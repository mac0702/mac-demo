// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract StakingContract is ReentrancyGuard, Ownable {
    IERC20 public stakingToken;
    
    struct StakeInfo {
        uint256 amount;
        uint256 timestamp;
        bool isActive;
    }
    
    mapping(address => StakeInfo) public stakes;
    address[] public stakers;
    mapping(address => uint256) private stakerIndex;
    uint256 public totalStaked;
    uint256 public minimumStake = 100 * 10**18; // 100 tokens minimum
    uint256 public stakingPeriod = 7 days; // Minimum staking period
    
    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount);
    event StakeSlashed(address indexed user, uint256 amount, string reason);
    
    constructor(address _stakingToken) {
        stakingToken = IERC20(_stakingToken);
    }
    
    function stake(uint256 amount) external nonReentrant {
        require(amount >= minimumStake, "Amount below minimum stake");
        require(stakingToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");
        
        if (!stakes[msg.sender].isActive) {
            stakers.push(msg.sender);
            stakerIndex[msg.sender] = stakers.length - 1;
        }
        
        stakes[msg.sender].amount += amount;
        stakes[msg.sender].timestamp = block.timestamp;
        stakes[msg.sender].isActive = true;
        totalStaked += amount;
        
        emit Staked(msg.sender, amount);
    }
    
    function unstake() external nonReentrant {
        StakeInfo storage stakeInfo = stakes[msg.sender];
        require(stakeInfo.amount > 0, "No stake found");
        require(stakeInfo.isActive, "Stake not active");
        require(block.timestamp >= stakeInfo.timestamp + stakingPeriod, "Staking period not over");
        
        uint256 amount = stakeInfo.amount;
        stakeInfo.amount = 0;
        stakeInfo.isActive = false;
        totalStaked -= amount;

        // Remove from stakers array efficiently (O(1))
        uint256 indexToRemove = stakerIndex[msg.sender];
        address lastStaker = stakers[stakers.length - 1];
        stakers[indexToRemove] = lastStaker;
        stakerIndex[lastStaker] = indexToRemove;
        stakers.pop();
        delete stakerIndex[msg.sender];
        
        require(stakingToken.transfer(msg.sender, amount), "Transfer failed");
        
        emit Unstaked(msg.sender, amount);
    }
    
    function slashStake(address staker, uint256 amount, string memory reason) external onlyOwner {
        StakeInfo storage stakeInfo = stakes[staker];
        require(stakeInfo.amount >= amount, "Insufficient stake to slash");
        
        stakeInfo.amount -= amount;
        totalStaked -= amount;
        
        // Burned tokens (sent to dead address)
        require(stakingToken.transfer(address(0x000000000000000000000000000000000000dEaD), amount), "Slash transfer failed");
        
        emit StakeSlashed(staker, amount, reason);
    }
    
    function getStakerCount() external view returns (uint256) {
        return stakers.length;
    }
    
    function getActiveStakers() external view returns (address[] memory) {
        // Since stakers array now only contains active stakers, return it directly
        return stakers;
    }
    
    function setMinimumStake(uint256 _minimumStake) external onlyOwner {
        minimumStake = _minimumStake;
    }
    
    function setStakingPeriod(uint256 _stakingPeriod) external onlyOwner {
        stakingPeriod = _stakingPeriod;
    }
}