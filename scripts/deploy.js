const { ethers } = require("hardhat");

async function main() {
  console.log("Starting deployment...");
  
  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString());

  // Deploy MLValidationToken
  console.log("\nDeploying MLValidationToken...");
  const MLValidationToken = await ethers.getContractFactory("MLValidationToken");
  const token = await MLValidationToken.deploy();
  await token.waitForDeployment();
  console.log("MLValidationToken deployed to:", token.target);

  // Deploy StakingContract
  console.log("\nDeploying StakingContract...");
  const StakingContract = await ethers.getContractFactory("StakingContract");
  const stakingContract = await StakingContract.deploy(token.target);
  await stakingContract.waitForDeployment();
  console.log("StakingContract deployed to:", stakingContract.target);

  // Deploy ModelRegistry
  console.log("\nDeploying ModelRegistry...");
  const ModelRegistry = await ethers.getContractFactory("ModelRegistry");
  const modelRegistry = await ModelRegistry.deploy();
  await modelRegistry.waitForDeployment();
  console.log("ModelRegistry deployed to:", modelRegistry.target);

  // Deploy ValidationContract
  console.log("\nDeploying ValidationContract...");
  const ValidationContract = await ethers.getContractFactory("ValidationContract");
  const validationContract = await ValidationContract.deploy(
    token.target,
    stakingContract.target,
    modelRegistry.target
  );
  await validationContract.waitForDeployment();
  console.log("ValidationContract deployed to:", validationContract.target);

  // Set up contract connections
  console.log("\nSetting up contract connections...");
  await modelRegistry.setContracts(stakingContract.target, validationContract.target);
  await modelRegistry.setPaymentToken(token.target);
  console.log("ModelRegistry contracts set");

  // Transfer some tokens to ValidationContract for rewards
  const rewardAmount = ethers.parseEther("10000"); // 10,000 tokens
  await token.transfer(validationContract.target, rewardAmount);
  console.log("Transferred reward tokens to ValidationContract");

  // Transfer ownership if needed (optional)
  // await token.transferOwnership("0x...");
  // await stakingContract.transferOwnership("0x...");
  // await modelRegistry.transferOwnership("0x...");
  // await validationContract.transferOwnership("0x...");

  console.log("\n=== Deployment Summary ===");
  console.log("MLValidationToken:", token.target);
  console.log("StakingContract:", stakingContract.target);
  console.log("ModelRegistry:", modelRegistry.target);
  console.log("ValidationContract:", validationContract.target);
  
  // Save deployment addresses to file
  const fs = require('fs');
  const deploymentInfo = {
    network: "localhost", // Change this based on your network
    contracts: {
      MLValidationToken: token.target,
      StakingContract: stakingContract.target,
      ModelRegistry: modelRegistry.target,
      ValidationContract: validationContract.target
    },
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };
  
  fs.writeFileSync(
    'deployment-addresses.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\nDeployment addresses saved to deployment-addresses.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });