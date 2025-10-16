import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Button,
  Paper
} from '@mui/material';
import {
  TrendingUp,
  Assignment,
  CheckCircle,
  Schedule,
  Refresh
} from '@mui/icons-material';
import { useWeb3 } from '../../hooks/useWeb3';
import { VALIDATION_STATUS, VALIDATION_STATUS_COLORS } from '../../contracts/contractConfig';
import StatsCards from './StatsCards';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { contracts, account, formatTokens, formatAddress, isConnected } = useWeb3();
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalStaked: '0',
      activeTasks: 0,
      completedValidations: 0,
      totalRewards: '0',
      stakingChange: '+0%',
      tasksChange: '+0%',
      completedChange: '+0%',
      rewardsChange: '+0%',
      isValidatorActive: false,
      pendingTasks: 0
    },
    recentActivity: [],
    chartData: [],
    statusDistribution: []
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isConnected && contracts.staking && contracts.validation && contracts.modelRegistry) {
      loadDashboardData();
    }
  }, [isConnected, contracts, account]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load user stake info
      const userStake = await contracts.staking.stakes(account);
      const validatorTasks = await contracts.validation.getValidatorTasks(account);
      const pendingModels = await contracts.modelRegistry.getPendingModels();
      
      // Load tasks data
      const tasksData = await Promise.all(
        validatorTasks.map(async (taskId) => {
          const [validationTask, model] = await Promise.all([
            contracts.validation.getValidationTask(taskId),
            contracts.modelRegistry.getModel(taskId)
          ]);
          
          return {
            id: taskId.toString(),
            completed: validationTask.completed,
            isValid: validationTask.isValid,
            deadline: Number(validationTask.deadline),
            model: {
              name: model.name,
              status: Number(model.status),
              timestamp: Number(model.timestamp)
            }
          };
        })
      );
      
      const activeTasks = tasksData.filter(t => !t.completed && Date.now() / 1000 < t.deadline).length;
      const completedValidations = tasksData.filter(t => t.completed).length;
      
      // Calculate status distribution
      const statusCounts = tasksData.reduce((acc, task) => {
        const status = task.model.status;
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});
      
      const statusDistribution = Object.keys(statusCounts).map(status => ({
        name: VALIDATION_STATUS[status],
        value: statusCounts[status],
        color: VALIDATION_STATUS_COLORS[status]
      }));
      
      // Generate chart data (mock data for demo)
      const chartData = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return {
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          validations: Math.floor(Math.random() * 5) + (i * 2),
          rewards: Math.floor(Math.random() * 100) + (i * 20)
        };
      });
      
      // Recent activity
      const recentActivity = tasksData
        .sort((a, b) => b.model.timestamp - a.model.timestamp)
        .slice(0, 5)
        .map(task => ({
          id: task.id,
          action: task.completed ? (task.isValid ? 'Validated' : 'Rejected') : 'Assigned',
          modelName: task.model.name,
          timestamp: task.model.timestamp,
          status: task.model.status
        }));
      
      setDashboardData({
        stats: {
          totalStaked: userStake.amount.toString(),
          activeTasks,
          completedValidations,
          totalRewards: (completedValidations * 50).toString(), // Assuming 50 MVT per validation
          stakingChange: '+5.2%',
          tasksChange: activeTasks > 0 ? `+${activeTasks}` : '+0%',
          completedChange: completedValidations > 0 ? `+${completedValidations}` : '+0%',
          rewardsChange: '+12.4%',
          isValidatorActive: userStake.isActive,
          pendingTasks: pendingModels.length
        },
        recentActivity,
        chartData,
        statusDistribution
      });
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
    toast.success('Dashboard refreshed!');
  };

  if (!isConnected) {
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        Please connect your wallet to view your miner dashboard.
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            Miner Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back! Here's your validation activity overview.
          </Typography>
        </Box>
        <Button 
          variant="outlined" 
          startIcon={<Refresh />} 
          onClick={handleRefresh}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {/* Stats Cards */}
      <StatsCards stats={dashboardData.stats} loading={loading} />

      {/* Charts and Activity */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Performance Chart */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                📈 Validation Performance
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dashboardData.chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="validations" 
                      stroke="#1976d2" 
                      strokeWidth={3}
                      name="Validations"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="rewards" 
                      stroke="#4caf50" 
                      strokeWidth={3}
                      name="Rewards (MVT)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Status Distribution */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                🎯 Task Status Distribution
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <CircularProgress />
                </Box>
              ) : dashboardData.statusDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dashboardData.statusDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {dashboardData.statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
                  <Typography color="text.secondary">No validation data yet</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                🕒 Recent Activity
              </Typography>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress />
                </Box>
              ) : dashboardData.recentActivity.length > 0 ? (
                <List>
                  {dashboardData.recentActivity.map((activity, index) => (
                    <React.Fragment key={activity.id}>
                      <ListItem>
                        <ListItemIcon>
                          {activity.action === 'Validated' ? (
                            <CheckCircle color="success" />
                          ) : activity.action === 'Rejected' ? (
                            <CheckCircle color="error" />
                          ) : (
                            <Assignment color="primary" />
                          )}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="body1">
                                {activity.action} model: {activity.modelName}
                              </Typography>
                              <Chip 
                                label={VALIDATION_STATUS[activity.status]}
                                size="small"
                                sx={{ 
                                  bgcolor: VALIDATION_STATUS_COLORS[activity.status], 
                                  color: 'white' 
                                }}
                              />
                            </Box>
                          }
                          secondary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                              <Schedule sx={{ fontSize: 14 }} />
                              {new Date(activity.timestamp * 1000).toLocaleString()}
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < dashboardData.recentActivity.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'grey.50' }}>
                  <Typography color="text.secondary">
                    No recent activity. Start validating models to see your history here!
                  </Typography>
                </Paper>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;