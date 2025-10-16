import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Alert,
  Chip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import {
  AccountBalance,
  Lock,
  LockOpen,
  TrendingUp,
  Info,
  Timer
} from '@mui/icons-material';
import { useWeb3 } from '../../hooks/useWeb3';
import toast from 'react-hot-toast';
import { ethers } from 'ethers';

const StakingPanel = () => {
  const { contracts, account, formatTokens, isConnected } = useWeb3();
  const [stakeAmount, setStakeAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [stakingData, setStakingData] = useState({
    userStake: { amount: '0', timestamp: 0, isActive: false },
    tokenBalance: '0',
    totalStaked: '0',
    minimumStake: '0',
    stakingPeriod: 0,
    activeStakers: []
  });
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);

  useEffect(() => {
    if (isConnected && contracts.staking && contracts.token) {
      loadStakingData();
    }
  }, [isConnected, contracts, account]);

  const loadStakingData = async () => {
    try {
      const [userStake, tokenBalance, totalStaked, minimumStake, stakingPeriod, activeStakers] = await Promise.all([
        contracts.staking.stakes(account),
        contracts.token.balanceOf(account),
        contracts.staking.totalStaked(),
        contracts.staking.minimumStake(),
        contracts.staking.stakingPeriod(),
        contracts.staking.getActiveStakers()
      ]);

      setStakingData({
        userStake: {
          amount: userStake.amount.toString(),
          timestamp: Number(userStake.timestamp),
          isActive: userStake.isActive
        },
        tokenBalance: tokenBalance.toString(),
        totalStaked: totalStaked.toString(),
        minimumStake: minimumStake.toString(),
        stakingPeriod: Number(stakingPeriod),
        activeStakers: activeStakers
      });
    } catch (error) {
      console.error('Error loading staking data:', error);
      toast.error('Failed to load staking data');
    }
  };

  const handleStake = async () => {
    if (!stakeAmount || parseFloat(stakeAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      const amount = ethers.parseEther(stakeAmount);
      
      // Check allowance and approve if needed
      const allowance = await contracts.token.allowance(account, contracts.staking.target);
      if (allowance < amount) {
        toast.loading('Approving tokens...');
        const approveTx = await contracts.token.approve(contracts.staking.target, amount);
        await approveTx.wait();
        toast.dismiss();
      }

      toast.loading('Staking tokens...');
      const stakeTx = await contracts.staking.stake(amount);
      await stakeTx.wait();
      
      toast.dismiss();
      toast.success('Successfully staked tokens!');
      setStakeAmount('');
      loadStakingData();
    } catch (error) {
      toast.dismiss();
      console.error('Staking error:', error);
      toast.error(error.reason || 'Failed to stake tokens');
    } finally {
      setLoading(false);
    }
  };

  const handleUnstake = async () => {
    try {
      setLoading(true);
      toast.loading('Unstaking tokens...');
      
      const unstakeTx = await contracts.staking.unstake();
      await unstakeTx.wait();
      
      toast.dismiss();
      toast.success('Successfully unstaked tokens!');
      loadStakingData();
    } catch (error) {
      toast.dismiss();
      console.error('Unstaking error:', error);
      toast.error(error.reason || 'Failed to unstake tokens');
    } finally {
      setLoading(false);
    }
  };

  const canUnstake = () => {
    if (!stakingData.userStake.isActive) return false;
    const stakingEndTime = stakingData.userStake.timestamp + stakingData.stakingPeriod;
    const currentTime = Math.floor(Date.now() / 1000);
    return currentTime >= stakingEndTime;
  };

  const getTimeUntilUnstake = () => {
    if (!stakingData.userStake.isActive) return 0;
    const stakingEndTime = stakingData.userStake.timestamp + stakingData.stakingPeriod;
    const currentTime = Math.floor(Date.now() / 1000);
    return Math.max(0, stakingEndTime - currentTime);
  };

  const formatTime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  if (!isConnected) {
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        Please connect your wallet to access staking features.
      </Alert>
    );
  }

  return (
    <Grid container spacing={3}>
      {/* Staking Form */}
      <Grid item xs={12} md={6}>
        <Card sx={{ height: 'fit-content' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <AccountBalance sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Stake Tokens
              </Typography>
              <Button size="small" onClick={() => setInfoDialogOpen(true)} sx={{ ml: 'auto' }}>
                <Info /> Info
              </Button>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Your Token Balance: {formatTokens(stakingData.tokenBalance)} MVT
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Minimum Stake: {formatTokens(stakingData.minimumStake)} MVT
              </Typography>
            </Box>

            <TextField
              fullWidth
              label="Amount to Stake"
              type="number"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
              placeholder="Enter amount in MVT"
              disabled={loading}
              sx={{ mb: 3 }}
              InputProps={{
                endAdornment: (
                  <Button
                    size="small"
                    onClick={() => setStakeAmount(formatTokens(stakingData.tokenBalance))}
                  >
                    MAX
                  </Button>
                )
              }}
            />

            <Button
              fullWidth
              variant="contained"
              onClick={handleStake}
              disabled={loading || !stakeAmount}
              startIcon={<Lock />}
              sx={{ height: 48 }}
            >
              {loading ? 'Staking...' : 'Stake Tokens'}
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {/* Current Stake Info */}
      <Grid item xs={12} md={6}>
        <Card sx={{ height: 'fit-content' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <TrendingUp sx={{ mr: 1, color: 'success.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Your Stake
              </Typography>
              {stakingData.userStake.isActive && (
                <Chip label="Active" color="success" size="small" sx={{ ml: 'auto' }} />
              )}
            </Box>

            {stakingData.userStake.isActive ? (
              <>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    {formatTokens(stakingData.userStake.amount)} MVT
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Staked on {new Date(stakingData.userStake.timestamp * 1000).toLocaleDateString()}
                  </Typography>
                </Box>

                {!canUnstake() && (
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Timer sx={{ mr: 1, fontSize: 16 }} />
                      <Typography variant="body2">
                        Time until unstake: {formatTime(getTimeUntilUnstake())}
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={((stakingData.stakingPeriod - getTimeUntilUnstake()) / stakingData.stakingPeriod) * 100}
                      sx={{ borderRadius: 1 }}
                    />
                  </Box>
                )}

                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleUnstake}
                  disabled={loading || !canUnstake()}
                  startIcon={<LockOpen />}
                  color={canUnstake() ? 'primary' : 'inherit'}
                  sx={{ height: 48 }}
                >
                  {canUnstake() ? 'Unstake Tokens' : `Unstake Available in ${formatTime(getTimeUntilUnstake())}`}
                </Button>
              </>
            ) : (
              <Alert severity="info">
                You haven't staked any tokens yet. Stake to become an active validator!
              </Alert>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Network Stats */}
      <Grid item xs={12}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
              Network Statistics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    {formatTokens(stakingData.totalStaked)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Staked MVT
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                    {stakingData.activeStakers.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Active Validators
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                    {formatTime(stakingData.stakingPeriod)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Minimum Staking Period
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Info Dialog */}
      <Dialog open={infoDialogOpen} onClose={() => setInfoDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Staking Information</DialogTitle>
        <DialogContent>
          <List>
            <ListItem>
              <ListItemText
                primary="Minimum Stake"
                secondary={`You must stake at least ${formatTokens(stakingData.minimumStake)} MVT to become a validator`}
              />
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemText
                primary="Staking Period"
                secondary={`Once staked, tokens are locked for ${formatTime(stakingData.stakingPeriod)} before you can unstake`}
              />
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemText
                primary="Validator Selection"
                secondary="Active validators are randomly selected to validate submitted ML models"
              />
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemText
                primary="Rewards"
                secondary="Earn MVT tokens for successfully validating models. Dishonest behavior results in stake slashing"
              />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInfoDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
};

export default StakingPanel;