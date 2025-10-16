// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./StakingContract.sol";
import "./ModelRegistry.sol";

contract ValidationContract is ReentrancyGuard, Ownable {
    IERC20 public rewardToken;
    StakingContract public stakingContract;
    ModelRegistry public modelRegistry;
    
    struct ValidationTask {
        uint256 modelId;
        address validator;
        uint256 deadline;
        bool completed;
        bool isValid;
        string validationReport;
    }
    
    mapping(uint256 => ValidationTask) public validationTasks;
    mapping(address => uint256[]) public validatorTasks;
    
    uint256 public validationReward = 50 * 10**18; // 50 tokens reward
    uint256 public validationDeadline = 24 hours;
    uint256 public slashAmount = 25 * 10**18; // 25 tokens slashed for dishonest behavior
    
    // Random number generation (simplified - in production use Chainlink VRF)
    uint256 private nonce;
    
    event ValidatorSelected(uint256 indexed modelId, address indexed validator, uint256 deadline);
    event ValidationSubmitted(uint256 indexed modelId, address indexed validator, bool isValid);
    event RewardDistributed(uint256 indexed modelId, address indexed validator, uint256 amount);
    event ValidatorSlashed(address indexed validator, uint256 amount, string reason);
    
    constructor(
        address _rewardToken,
        address _stakingContract,
        address _modelRegistry
    ) {
        rewardToken = IERC20(_rewardToken);
        stakingContract = StakingContract(_stakingContract);
        modelRegistry = ModelRegistry(_modelRegistry);
    }
    
    function selectValidatorForModel(uint256 modelId) external nonReentrant {
        ModelRegistry.Model memory model = modelRegistry.getModel(modelId);
        require(model.status == ModelRegistry.ValidationStatus.Pending, "Model not pending");
        
        address[] memory activeStakers = stakingContract.getActiveStakers();
        require(activeStakers.length > 0, "No active validators available");
        
        // Simple random selection (use Chainlink VRF in production)
        uint256 randomIndex = uint256(keccak256(abi.encodePacked(block.timestamp, block.difficulty, nonce))) % activeStakers.length;
        address selectedValidator = activeStakers[randomIndex];
        nonce++;
        
        uint256 deadline = block.timestamp + validationDeadline;
        
        validationTasks[modelId] = ValidationTask({
            modelId: modelId,
            validator: selectedValidator,
            deadline: deadline,
            completed: false,
            isValid: false,
            validationReport: ""
        });
        
        validatorTasks[selectedValidator].push(modelId);
        
        // Update model registry
        modelRegistry.assignValidator(modelId, selectedValidator);
        
        emit ValidatorSelected(modelId, selectedValidator, deadline);
    }
    
    function submitValidation(
        uint256 modelId,
        bool isValid,
        string memory validationReport
    ) external nonReentrant {
        ValidationTask storage task = validationTasks[modelId];
        require(task.validator == msg.sender, "Not assigned validator");
        require(!task.completed, "Validation already completed");
        require(block.timestamp <= task.deadline, "Validation deadline passed");
        require(bytes(validationReport).length > 0, "Validation report required");
        
        task.completed = true;
        task.isValid = isValid;
        task.validationReport = validationReport;
        
        // Update model status
        ModelRegistry.ValidationStatus newStatus = isValid ? 
            ModelRegistry.ValidationStatus.Validated : 
            ModelRegistry.ValidationStatus.Rejected;
        
        modelRegistry.updateModelStatus(modelId, newStatus);
        
        // Distribute rewards
        _distributeRewards(modelId, msg.sender, isValid);
        
        emit ValidationSubmitted(modelId, msg.sender, isValid);
    }
    
    function _distributeRewards(uint256 modelId, address validator, bool isValid) internal {
        // Reward the validator
        require(rewardToken.transfer(validator, validationReward), "Reward transfer failed");
        emit RewardDistributed(modelId, validator, validationReward);
        
        // If model is valid, reward the model submitter
        if (isValid) {
            ModelRegistry.Model memory model = modelRegistry.getModel(modelId);
            uint256 submitterReward = validationReward / 2; // 50% of validator reward
            require(rewardToken.transfer(model.submitter, submitterReward), "Submitter reward transfer failed");
            emit RewardDistributed(modelId, model.submitter, submitterReward);
        }
    }
    
    function handleMissedValidation(uint256 modelId) external onlyOwner {
        ValidationTask storage task = validationTasks[modelId];
        require(!task.completed, "Validation already completed");
        require(block.timestamp > task.deadline, "Deadline not passed");
        
        // Slash the validator's stake
        stakingContract.slashStake(task.validator, slashAmount, "Missed validation deadline");
        
        // Reset model to pending for reassignment
        modelRegistry.updateModelStatus(modelId, ModelRegistry.ValidationStatus.Pending);
        
        emit ValidatorSlashed(task.validator, slashAmount, "Missed validation deadline");
    }
    
    function disputeValidation(uint256 modelId, string memory reason) external {
        ModelRegistry.Model memory model = modelRegistry.getModel(modelId);
        require(msg.sender == model.submitter, "Only model submitter can dispute");
        require(
            model.status == ModelRegistry.ValidationStatus.Rejected,
            "Can only dispute rejected models"
        );
        
        // Mark as disputed - would trigger human review in production
        modelRegistry.updateModelStatus(modelId, ModelRegistry.ValidationStatus.Disputed);
    }
    
    function getValidationTask(uint256 modelId) external view returns (ValidationTask memory) {
        return validationTasks[modelId];
    }
    
    function getValidatorTasks(address validator) external view returns (uint256[] memory) {
        return validatorTasks[validator];
    }
    
    function setValidationReward(uint256 _validationReward) external onlyOwner {
        validationReward = _validationReward;
    }
    
    function setValidationDeadline(uint256 _validationDeadline) external onlyOwner {
        validationDeadline = _validationDeadline;
    }
    
    function setSlashAmount(uint256 _slashAmount) external onlyOwner {
        slashAmount = _slashAmount;
    }
    
    function depositRewards(uint256 amount) external onlyOwner {
        require(rewardToken.transferFrom(msg.sender, address(this), amount), "Deposit failed");
    }
}