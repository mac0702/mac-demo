import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Chip,
  LinearProgress
} from '@mui/material';
import {
  AccountBalance,
  Assignment,
  TrendingUp,
  Timer,
  CheckCircle,
  Warning
} from '@mui/icons-material';

const StatsCards = ({ stats, loading }) => {
  const statsConfig = [
    {
      title: 'Total Staked',
      value: stats.totalStaked || '0',
      unit: 'MVT',
      icon: <AccountBalance sx={{ fontSize: 40, color: '#1976d2' }} />,
      color: '#e3f2fd',
      change: stats.stakingChange || '+0%'
    },
    {
      title: 'Active Tasks',
      value: stats.activeTasks || '0',
      unit: 'tasks',
      icon: <Assignment sx={{ fontSize: 40, color: '#f57c00' }} />,
      color: '#fff3e0',
      change: stats.tasksChange || '+0%'
    },
    {
      title: 'Completed Validations',
      value: stats.completedValidations || '0',
      unit: 'models',
      icon: <CheckCircle sx={{ fontSize: 40, color: '#388e3c' }} />,
      color: '#e8f5e8',
      change: stats.completedChange || '+0%'
    },
    {
      title: 'Total Rewards',
      value: stats.totalRewards || '0',
      unit: 'MVT',
      icon: <TrendingUp sx={{ fontSize: 40, color: '#7b1fa2' }} />,
      color: '#f3e5f5',
      change: stats.rewardsChange || '+0%'
    }
  ];

  if (loading) {
    return (
      <Grid container spacing={3}>
        {[1, 2, 3, 4].map((item) => (
          <Grid item xs={12} sm={6} md={3} key={item}>
            <Card sx={{ height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress />
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Grid container spacing={3}>
      {statsConfig.map((stat, index) => (
        <Grid item xs={12} sm={6} md={3} key={index}>
          <Card 
            sx={{ 
              height: '140px',
              background: `linear-gradient(135deg, ${stat.color} 0%, white 100%)`,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
              }
            }}
          >
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    {stat.title}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', mt: 1 }}>
                    {stat.value}
                    <Typography component="span" variant="h6" color="text.secondary" sx={{ ml: 1 }}>
                      {stat.unit}
                    </Typography>
                  </Typography>
                </Box>
                {stat.icon}
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Chip 
                  label={stat.change}
                  size="small"
                  color={stat.change.startsWith('+') ? 'success' : 'error'}
                  sx={{ fontSize: '0.75rem' }}
                />
                <LinearProgress 
                  variant="determinate" 
                  value={Math.min(parseInt(stat.value) * 2, 100)} 
                  sx={{ width: '40%', height: 4, borderRadius: 2 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
      
      {/* Status Indicator */}
      <Grid item xs={12}>
        <Card sx={{ mt: 2, bgcolor: '#f8f9fa' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {stats.isValidatorActive ? (
                <>
                  <CheckCircle color="success" />
                  <Typography variant="body1" color="success.main" sx={{ fontWeight: 500 }}>
                    ✅ You are an active validator
                  </Typography>
                </>
              ) : (
                <>
                  <Warning color="warning" />
                  <Typography variant="body1" color="warning.main" sx={{ fontWeight: 500 }}>
                    ⚠️ Stake tokens to become an active validator
                  </Typography>
                </>
              )}
              
              {stats.pendingTasks > 0 && (
                <>
                  <Timer color="primary" sx={{ ml: 3 }} />
                  <Typography variant="body1" color="primary.main" sx={{ fontWeight: 500 }}>
                    ⏱️ {stats.pendingTasks} task(s) awaiting validation
                  </Typography>
                </>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default StatsCards;