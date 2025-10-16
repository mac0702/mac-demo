# ML Validation Platform - Miner UI

A comprehensive React-based user interface for miners/validators in the ML Validation Platform. This dashboard allows miners to stake tokens, view validation tasks, submit validations, and track their rewards.

## Features

### 🎯 Dashboard
- **Real-time Statistics**: View staked tokens, active tasks, completed validations, and total rewards
- **Performance Charts**: Track validation performance over time
- **Status Distribution**: Visual breakdown of task statuses
- **Recent Activity**: Timeline of recent validation activities

### 💰 Staking
- **Token Staking**: Stake MVT tokens to become an active validator
- **Unstaking**: Withdraw staked tokens after the minimum period
- **Network Stats**: View total staked tokens and active validators
- **Real-time Balance**: Monitor token balance and staking status

### 📋 Validation Tasks
- **Task Management**: View assigned validation tasks with deadlines
- **Model Review**: Access model details and IPFS links
- **Validation Submission**: Submit validation decisions with detailed reports
- **Task History**: Track completed validations and results

### 🔐 Web3 Integration
- **Wallet Connection**: Connect with MetaMask and other Web3 wallets
- **Smart Contract Interaction**: Direct interaction with deployed contracts
- **Transaction Management**: Handle approvals, staking, and validation submissions
- **Real-time Updates**: Live blockchain data synchronization

## Prerequisites

- Node.js 16+ and npm
- MetaMask or compatible Web3 wallet
- Access to the deployed smart contracts (localhost or testnet)

## Installation

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm start
   ```

4. **Open browser**: Navigate to `http://localhost:3000`

## Configuration

### Contract Addresses
Update contract addresses in `src/contracts/contractConfig.js`:

```javascript
export const CONTRACT_ADDRESSES = {
  MLValidationToken: "0x...",
  StakingContract: "0x...",
  ModelRegistry: "0x...",
  ValidationContract: "0x..."
};
```

### Network Configuration
Ensure your MetaMask is connected to the correct network where contracts are deployed (localhost:8545 for local development).

## Usage Guide

### 1. Connect Wallet
- Click "Connect Wallet" in the header
- Approve the connection in MetaMask
- Your address will appear in the header

### 2. Stake Tokens
- Navigate to "Staking" tab
- Enter amount to stake (minimum 100 MVT)
- Approve token spending
- Confirm staking transaction
- You're now an active validator!

### 3. Validate Models
- Check "Validation Tasks" for assigned tasks
- Review model details and IPFS content
- Submit validation with detailed report
- Earn rewards for successful validations

### 4. Monitor Performance
- Use "Dashboard" to track statistics
- View performance charts and trends
- Monitor staking status and rewards

## Smart Contract Integration

The UI interacts with four main contracts:

- **MLValidationToken**: ERC20 token for payments and rewards
- **StakingContract**: Handles validator staking and slashing
- **ModelRegistry**: Manages model submissions and statuses
- **ValidationContract**: Orchestrates the validation process

## Technologies Used

- **React 18**: Modern React with hooks
- **Material-UI**: Comprehensive UI component library
- **Ethers.js**: Ethereum blockchain interaction
- **Recharts**: Data visualization and charts
- **React Hot Toast**: Toast notifications

## Development

### Project Structure
```
src/
├── components/
│   ├── Dashboard/       # Dashboard components
│   ├── Layout/          # Header and layout
│   ├── Staking/         # Staking interface
│   └── Tasks/           # Validation tasks
├── contracts/           # Contract config and ABIs
├── hooks/               # Custom React hooks
├── App.js              # Main app component
└── index.js            # App entry point
```

### Adding New Features

1. **New Contract Function**: Add to `contractConfig.js` ABI
2. **New Hook**: Create in `hooks/` directory
3. **New Component**: Follow Material-UI patterns
4. **New Page**: Add to App.js routing

## Troubleshooting

### Common Issues

1. **"Cannot read properties of undefined"**
   - Ensure wallet is connected
   - Check contract addresses are correct
   - Verify network connection

2. **Transaction Failures**
   - Check token balance and allowances
   - Ensure sufficient gas
   - Verify contract is deployed

3. **Data Not Loading**
   - Refresh the page
   - Check browser console for errors
   - Verify MetaMask network

### MetaMask Setup for Local Development

1. Add localhost network:
   - Network Name: Localhost 8545
   - New RPC URL: http://localhost:8545
   - Chain ID: 31337
   - Currency Symbol: ETH

2. Import test account using private key from Hardhat

## Contributing

This UI is designed to be extensible and maintainable:

- Follow Material-UI design patterns
- Use custom hooks for blockchain interactions
- Implement proper error handling
- Add loading states for better UX
- Include responsive design for mobile devices

## License

MIT License - see LICENSE file for details.