import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  AccountBalanceWallet,
  Dashboard,
  Assignment,
  AccountBalance,
  Settings,
  Logout
} from '@mui/icons-material';
import { useWeb3 } from '../../hooks/useWeb3';
import { useHashPack } from '../../hooks/useHashPack';

const Header = ({ currentPage, onPageChange }) => {
  const { account, isConnected, connectWallet, disconnectWallet, formatAddress } = useWeb3();
  const { accountId: hashPackAccount, isConnected: hashPackConnected, connectWallet: connectHashPack, disconnectWallet: disconnectHashPack, formatAccountId } = useHashPack();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [walletMenuAnchor, setWalletMenuAnchor] = React.useState(null);
  
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleWalletMenuOpen = (event) => {
    setWalletMenuAnchor(event.currentTarget);
  };

  const handleWalletMenuClose = () => {
    setWalletMenuAnchor(null);
  };

  
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Dashboard /> },
    { id: 'tasks', label: 'Validation Tasks', icon: <Assignment /> },
    { id: 'staking', label: 'Staking', icon: <AccountBalance /> }
  ];

  return (
    <AppBar position="fixed" sx={{ zIndex: 1201, background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)' }}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
          🤖 ML Validation Miner
        </Typography>
        
        {/* Navigation */}
        <Box sx={{ display: 'flex', gap: 1, mr: 3 }}>
          {navigationItems.map((item) => (
            <Button
              key={item.id}
              color="inherit"
              startIcon={item.icon}
              onClick={() => onPageChange(item.id)}
              sx={{
                bgcolor: currentPage === item.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
        
        {/* Wallet Connection */}
        {isConnected ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              icon={<AccountBalanceWallet />}
              label={formatAddress(account)}
              color="primary"
              variant="outlined"
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.1)',
                color: 'white',
                borderColor: 'rgba(255,255,255,0.3)'
              }}
            />
            <IconButton
              color="inherit"
              onClick={handleMenuOpen}
              sx={{ ml: 1 }}
            >
              <Settings />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
              <MenuItem onClick={() => { handleMenuClose(); disconnectWallet(); }}>
                <Logout sx={{ mr: 1 }} />
                Disconnect Wallet
              </MenuItem>
            </Menu>
          </Box>
        ) : (
          <Button
            variant="contained"
            startIcon={<AccountBalanceWallet />}
            onClick={connectWallet}
            sx={{
              bgcolor: 'rgba(255,255,255,0.9)',
              color: '#1976d2',
              '&:hover': { bgcolor: 'white' }
            }}
          >
            Connect Wallet
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;