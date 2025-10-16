// Contract addresses from deployment
export const CONTRACT_ADDRESSES = {
  MLValidationToken: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
  StakingContract: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
  ModelRegistry: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
  ValidationContract: "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9"
};

// Simplified ABIs with essential functions for the UI
export const CONTRACT_ABIS = {
  MLValidationToken: [
    "function balanceOf(address owner) view returns (uint256)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function allowance(address owner, address spender) view returns (uint256)",
    "function totalSupply() view returns (uint256)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)"
  ],
  
  StakingContract: [
    "function stake(uint256 amount)",
    "function unstake()",
    "function stakes(address user) view returns (uint256 amount, uint256 timestamp, bool isActive)",
    "function getActiveStakers() view returns (address[])",
    "function totalStaked() view returns (uint256)",
    "function minimumStake() view returns (uint256)",
    "function stakingPeriod() view returns (uint256)",
    "event Staked(address indexed user, uint256 amount)",
    "event Unstaked(address indexed user, uint256 amount)",
    "event StakeSlashed(address indexed user, uint256 amount, string reason)"
  ],
  
  ModelRegistry: [
    "function submitModel(string ipfsHash, string name, string description)",
    "function getModel(uint256 modelId) view returns (tuple(uint256 id, string ipfsHash, address submitter, string name, string description, uint256 timestamp, uint8 status, address assignedValidator, uint256 submissionFee))",
    "function getUserModels(address user) view returns (uint256[])",
    "function getPendingModels() view returns (uint256[])",
    "function submissionFee() view returns (uint256)",
    "function modelCounter() view returns (uint256)",
    "event ModelSubmitted(uint256 indexed modelId, address indexed submitter, string ipfsHash, string name)",
    "event ModelStatusUpdated(uint256 indexed modelId, uint8 status)",
    "event ValidatorAssigned(uint256 indexed modelId, address indexed validator)"
  ],
  
  ValidationContract: [
    "function selectValidatorForModel(uint256 modelId)",
    "function submitValidation(uint256 modelId, bool isValid, string validationReport)",
    "function getValidationTask(uint256 modelId) view returns (tuple(uint256 modelId, address validator, uint256 deadline, bool completed, bool isValid, string validationReport))",
    "function getValidatorTasks(address validator) view returns (uint256[])",
    "function validationReward() view returns (uint256)",
    "function validationDeadline() view returns (uint256)",
    "event ValidatorSelected(uint256 indexed modelId, address indexed validator, uint256 deadline)",
    "event ValidationSubmitted(uint256 indexed modelId, address indexed validator, bool isValid)",
    "event RewardDistributed(uint256 indexed modelId, address indexed validator, uint256 amount)"
  ]
};

// Validation status enum
export const VALIDATION_STATUS = {
  0: 'Pending',
  1: 'In Progress', 
  2: 'Validated',
  3: 'Rejected',
  4: 'Disputed'
};

export const VALIDATION_STATUS_COLORS = {
  0: '#ff9800', // orange
  1: '#2196f3', // blue
  2: '#4caf50', // green
  3: '#f44336', // red
  4: '#9c27b0'  // purple
};