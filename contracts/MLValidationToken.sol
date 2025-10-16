// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MLValidationToken is ERC20, Ownable {
    uint256 public constant INITIAL_SUPPLY = 1_000_000e18;  // 1 million tokens
    uint256 public constant MAX_SUPPLY    = 10_000_000e18; // 10 million tokens max

    // Ownable automatically sets owner to msg.sender
    constructor() ERC20("ML Validation Token", "MVT") {
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    function mint(address to, uint256 amount) external onlyOwner {
        require(totalSupply() + amount <= MAX_SUPPLY, "Max supply exceeded");
        _mint(to, amount);
    }
}
