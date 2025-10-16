# ML Validation Platform - Smart Contracts

A Proof of Stake blockchain platform for validating machine learning models using smart contracts on Ethereum.

## 🎯 Overview

This platform allows:
- **Users** to submit ML models for validation
- **Miners/Validators** to stake tokens and validate models
- **Automatic** reward distribution based on validation results
- **Slashing** mechanism for dishonest validators

## 📋 Smart Contracts

### 1. MLValidationToken.sol
- ERC20 token used for staking and rewards
- Initial supply: 1,000,000 MVT
- Max supply: 10,000,000 MVT

### 2. StakingContract.sol
- Handles validator staking and unstaking
- Minimum stake: 100 MVT
- Staking period: 7 days
- Slashing mechanism for bad actors

### 3. ModelRegistry.sol
- Tracks submitted ML models
- Stores IPFS hashes and metadata
- Manages validation status
- Handles submission fees

### 4. ValidationContract.sol
- Selects validators randomly based on stake
- Manages validation tasks and deadlines
- Distributes rewards to validators and model submitters
- Handles disputes and missed validations

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm or yarn
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd blockchain-mp

# Install dependencies
npm install

# Copy environment file
cp env.example .env
```

### Compile Contracts

```bash
npm run compile
```

### Run Tests

```bash
npm run test
```

### Deploy to Local Network

```bash
# Start local Hardhat network
npm run node

# In another terminal, deploy contracts
npm run deploy:local
```

## 🔧 Contract Addresses

After deployment, contract addresses will be saved to `deployment-addresses.json`.

## 📖 Usage Examples

### For Model Submitters

```javascript
// Submit a model for validation (now uses MVT tokens)
const submissionFee = await modelRegistry.submissionFee();
await token.approve(modelRegistry.address, submissionFee);
await modelRegistry.submitModel(
  "QmYourIPFSHash",
  "My ML Model",
  "Description of the model"
);
```

### For Validators

```javascript
// Stake tokens to become a validator
const stakeAmount = ethers.utils.parseEther("200");
await token.approve(stakingContract.address, stakeAmount);
await stakingContract.stake(stakeAmount);

// Submit validation results
await validationContract.submitValidation(
  modelId,
  true, // isValid
  "Validation report details"
);
```

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   User (Model   │    │  Validator       │    │   Smart         │
│   Submitter)    │    │  (Miner)         │    │   Contracts     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │ 1. Submit Model       │                       │
         ├──────────────────────────────────────────────>│
         │                       │                       │
         │                       │ 2. Stake Tokens      │
         │                       ├──────────────────────>│
         │                       │                       │
         │                       │ 3. Get Selected      │
         │                       │<──────────────────────┤
         │                       │                       │
         │                       │ 4. Validate Model    │
         │                       ├──────────────────────>│
         │                       │                       │
         │ 5. Receive Rewards    │ 6. Receive Rewards    │
         │<──────────────────────┼──────────────────────┤
```

## 🧪 Testing

The test suite covers:
- Token minting and transfers
- Staking and unstaking functionality
- Model submission and validation
- Reward distribution
- Slashing mechanisms
- End-to-end workflows

Run tests with:
```bash
npm run test
```

## 🔐 Security Features

- **ReentrancyGuard**: Prevents reentrancy attacks
- **Access Control**: Owner-only functions for critical operations
- **Input Validation**: Comprehensive checks on all inputs
- **Slashing Mechanism**: Punishes dishonest validators
- **Time Locks**: Prevents immediate unstaking

## 📝 Development Notes

### Gas Optimization
- Structs are packed efficiently
- Minimal storage operations
- Batch operations where possible

### Upgrade Path
- Consider using OpenZeppelin's upgradeable contracts for production
- Implement proper governance mechanisms
- Add pausable functionality for emergency stops

## 🚀 Next Steps

1. **Backend Integration**: Connect with Node.js API
2. **IPFS Integration**: Store and retrieve ML models
3. **Frontend Development**: Build React interface
4. **Testnet Deployment**: Deploy to Sepolia testnet
5. **Security Audit**: Professional security review
6. **Mainnet Launch**: Production deployment

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For questions and support, please open an issue in the GitHub repository.