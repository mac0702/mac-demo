const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ML Validation Platform", function () {
  let token, stakingContract, modelRegistry, validationContract;
  let owner, user1, user2, validator1, validator2;
  
  beforeEach(async function () {
    [owner, user1, user2, validator1, validator2] = await ethers.getSigners();
    
    // Deploy MLValidationToken
    const MLValidationToken = await ethers.getContractFactory("MLValidationToken");
    token = await MLValidationToken.deploy();
    await token.waitForDeployment();
    
    // Deploy StakingContract
    const StakingContract = await ethers.getContractFactory("StakingContract");
    stakingContract = await StakingContract.deploy(token.target);
    await stakingContract.waitForDeployment();
    
    // Deploy ModelRegistry
    const ModelRegistry = await ethers.getContractFactory("ModelRegistry");
    modelRegistry = await ModelRegistry.deploy();
    await modelRegistry.waitForDeployment();
    
    // Deploy ValidationContract
    const ValidationContract = await ethers.getContractFactory("ValidationContract");
    validationContract = await ValidationContract.deploy(
      token.target,
      stakingContract.target,
      modelRegistry.target
    );
    await validationContract.waitForDeployment();
    
    // Set up connections
    await modelRegistry.setContracts(stakingContract.target, validationContract.target);
    await modelRegistry.setPaymentToken(token.target);
    
    // Transfer tokens to test accounts
    const transferAmount = ethers.parseEther("1000");
    await token.transfer(user1.address, transferAmount);
    await token.transfer(user2.address, transferAmount);
    await token.transfer(validator1.address, transferAmount);
    await token.transfer(validator2.address, transferAmount);
    
    // Transfer rewards to validation contract
    await token.transfer(validationContract.target, ethers.parseEther("10000"));
  });
  
  describe("Token Contract", function () {
    it("Should have correct initial supply", async function () {
      const totalSupply = await token.totalSupply();
      expect(totalSupply).to.equal(ethers.parseEther("1000000"));
    });
    
    it("Should allow owner to mint tokens", async function () {
      const mintAmount = ethers.parseEther("1000");
      await token.mint(user1.address, mintAmount);
      
      const balance = await token.balanceOf(user1.address);
      expect(balance).to.equal(ethers.parseEther("2000"));
    });
  });
  
  describe("Staking Contract", function () {
    it("Should allow users to stake tokens", async function () {
      const stakeAmount = ethers.parseEther("200");
      
      // Approve and stake
      await token.connect(validator1).approve(stakingContract.target, stakeAmount);
      await stakingContract.connect(validator1).stake(stakeAmount);
      
      const stake = await stakingContract.stakes(validator1.address);
      expect(stake.amount).to.equal(stakeAmount);
      expect(stake.isActive).to.be.true;
    });
    
    it("Should not allow staking below minimum", async function () {
      const stakeAmount = ethers.parseEther("50"); // Below minimum
      
      await token.connect(validator1).approve(stakingContract.target, stakeAmount);
      await expect(
        stakingContract.connect(validator1).stake(stakeAmount)
      ).to.be.revertedWith("Amount below minimum stake");
    });
    
    it("Should allow unstaking after period", async function () {
      const stakeAmount = ethers.parseEther("200");
      
      // Stake tokens
      await token.connect(validator1).approve(stakingContract.target, stakeAmount);
      await stakingContract.connect(validator1).stake(stakeAmount);
      
      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [7 * 24 * 60 * 60]); // 7 days
      await ethers.provider.send("evm_mine");
      
      // Unstake
      await stakingContract.connect(validator1).unstake();
      
      const stake = await stakingContract.stakes(validator1.address);
      expect(stake.amount).to.equal(0);
      expect(stake.isActive).to.be.false;
    });
  });
  
  describe("Model Registry", function () {
    it("Should allow users to submit models", async function () {
      const submissionFee = await modelRegistry.submissionFee();
      
      // Approve and submit model
      await token.connect(user1).approve(modelRegistry.target, submissionFee);
      await modelRegistry.connect(user1).submitModel(
        "QmTestHash123",
        "Test Model",
        "A test ML model"
      );
      
      const model = await modelRegistry.getModel(1);
      expect(model.submitter).to.equal(user1.address);
      expect(model.name).to.equal("Test Model");
      expect(model.ipfsHash).to.equal("QmTestHash123");
    });
    
    it("Should reject submission without proper approval", async function () {
      // Don't approve tokens
      await expect(
        modelRegistry.connect(user1).submitModel(
          "QmTestHash123",
          "Test Model",
          "A test ML model"
        )
      ).to.be.revertedWith("ERC20: insufficient allowance");
    });
  });
  
  describe("Validation Contract", function () {
    beforeEach(async function () {
      // Set up validators
      const stakeAmount = ethers.parseEther("200");
      
      await token.connect(validator1).approve(stakingContract.target, stakeAmount);
      await stakingContract.connect(validator1).stake(stakeAmount);
      
      await token.connect(validator2).approve(stakingContract.target, stakeAmount);
      await stakingContract.connect(validator2).stake(stakeAmount);
      
      // Submit a model
      const submissionFee = await modelRegistry.submissionFee();
      await token.connect(user1).approve(modelRegistry.target, submissionFee);
      await modelRegistry.connect(user1).submitModel(
        "QmTestHash123",
        "Test Model",
        "A test ML model"
      );
    });
    
    it("Should select validator for model", async function () {
      await validationContract.selectValidatorForModel(1);
      
      const task = await validationContract.getValidationTask(1);
      expect(task.modelId).to.equal(1);
      expect(task.validator).to.not.equal(ethers.ZeroAddress);
      
      const model = await modelRegistry.getModel(1);
      expect(model.status).to.equal(1); // InProgress
    });
    
    it("Should allow validator to submit validation", async function () {
      // Select validator
      await validationContract.selectValidatorForModel(1);
      const task = await validationContract.getValidationTask(1);
      
      // Submit validation
      const validatorSigner = await ethers.getImpersonatedSigner(task.validator);
      await validationContract.connect(validatorSigner).submitValidation(
        1,
        true,
        "Model validation passed all tests"
      );
      
      const updatedTask = await validationContract.getValidationTask(1);
      expect(updatedTask.completed).to.be.true;
      expect(updatedTask.isValid).to.be.true;
      
      const model = await modelRegistry.getModel(1);
      expect(model.status).to.equal(2); // Validated
    });
  });
  
  describe("End-to-End Workflow", function () {
    it("Should complete full validation workflow", async function () {
      // Setup: Validators stake
      const stakeAmount = ethers.parseEther("200");
      await token.connect(validator1).approve(stakingContract.target, stakeAmount);
      await stakingContract.connect(validator1).stake(stakeAmount);
      
      // Step 1: User submits model
      const submissionFee = await modelRegistry.submissionFee();
      await token.connect(user1).approve(modelRegistry.target, submissionFee);
      await modelRegistry.connect(user1).submitModel(
        "QmTestHash123",
        "Test Model",
        "A test ML model"
      );
      
      // Step 2: Validator is selected
      await validationContract.selectValidatorForModel(1);
      
      // Step 3: Validator completes validation
      const task = await validationContract.getValidationTask(1);
      const validatorSigner = await ethers.getImpersonatedSigner(task.validator);
      await validationContract.connect(validatorSigner).submitValidation(
        1,
        true,
        "Model validation successful"
      );
      
      // Verify final state
      const model = await modelRegistry.getModel(1);
      expect(model.status).to.equal(2); // Validated
      
      const finalTask = await validationContract.getValidationTask(1);
      expect(finalTask.completed).to.be.true;
      expect(finalTask.isValid).to.be.true;
    });
  });
});