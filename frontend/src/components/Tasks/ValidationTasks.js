import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Grid,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControl,
  FormLabel,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Assignment,
  CheckCircle,
  Cancel,
  AccessTime,
  OpenInNew,
  ExpandMore,
  Description,
  Person,
  Schedule
} from '@mui/icons-material';
import { useWeb3 } from '../../hooks/useWeb3';
import { VALIDATION_STATUS, VALIDATION_STATUS_COLORS } from '../../contracts/contractConfig';
import toast from 'react-hot-toast';

const ValidationTasks = () => {
  const { contracts, account, formatTokens, formatAddress, isConnected } = useWeb3();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [validationDialog, setValidationDialog] = useState({ open: false, task: null });
  const [validationForm, setValidationForm] = useState({ isValid: '', report: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isConnected && contracts.validation && contracts.modelRegistry) {
      loadTasks();
    }
  }, [isConnected, contracts, account]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      
      // Get user's validation tasks
      const taskIds = await contracts.validation.getValidatorTasks(account);
      
      const tasksData = await Promise.all(
        taskIds.map(async (taskId) => {
          const [validationTask, model] = await Promise.all([
            contracts.validation.getValidationTask(taskId),
            contracts.modelRegistry.getModel(taskId)
          ]);
          
          return {
            id: taskId.toString(),
            ...validationTask,
            model: {
              ...model,
              id: model.id.toString(),
              timestamp: Number(model.timestamp),
              status: Number(model.status),
              submissionFee: model.submissionFee.toString()
            },
            deadline: Number(validationTask.deadline),
            modelId: validationTask.modelId.toString()
          };
        })
      );
      
      setTasks(tasksData);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load validation tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleValidationSubmit = async () => {
    if (!validationForm.isValid || !validationForm.report.trim()) {
      toast.error('Please complete all validation fields');
      return;
    }

    try {
      setSubmitting(true);
      toast.loading('Submitting validation...');
      
      const tx = await contracts.validation.submitValidation(
        validationDialog.task.id,
        validationForm.isValid === 'true',
        validationForm.report
      );
      
      await tx.wait();
      
      toast.dismiss();
      toast.success('Validation submitted successfully!');
      
      setValidationDialog({ open: false, task: null });
      setValidationForm({ isValid: '', report: '' });
      loadTasks();
    } catch (error) {
      toast.dismiss();
      console.error('Validation submission error:', error);
      toast.error(error.reason || 'Failed to submit validation');
    } finally {
      setSubmitting(false);
    }
  };

  const openValidationDialog = (task) => {
    setValidationDialog({ open: true, task });
    setValidationForm({ isValid: '', report: '' });
  };

  const closeValidationDialog = () => {
    setValidationDialog({ open: false, task: null });
    setValidationForm({ isValid: '', report: '' });
  };

  const isTaskExpired = (deadline) => {
    return Date.now() / 1000 > deadline;
  };

  const formatTimeRemaining = (deadline) => {
    const remaining = deadline - Date.now() / 1000;
    if (remaining <= 0) return 'Expired';
    
    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const getTaskStatusColor = (task) => {
    if (task.completed) return 'success';
    if (isTaskExpired(task.deadline)) return 'error';
    return 'warning';
  };

  const getTaskStatusText = (task) => {
    if (task.completed) return 'Completed';
    if (isTaskExpired(task.deadline)) return 'Expired';
    return 'Pending';
  };

  if (!isConnected) {
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        Please connect your wallet to view validation tasks.
      </Alert>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Assignment sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Validation Tasks
        </Typography>
        <Chip 
          label={`${tasks.length} Total`} 
          color="primary" 
          sx={{ ml: 2 }}
        />
      </Box>

      {tasks.length === 0 ? (
        <Alert severity="info">
          No validation tasks assigned yet. Make sure you have staked tokens to be eligible for validator selection.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {tasks.map((task) => (
            <Grid item xs={12} key={task.id}>
              <Card 
                sx={{ 
                  border: `2px solid ${VALIDATION_STATUS_COLORS[task.model.status]}`,
                  transition: 'all 0.3s ease',
                  '&:hover': { transform: 'translateY(-2px)', boxShadow: 3 }
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {task.model.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Model ID: #{task.model.id} | Submitted by {formatAddress(task.model.submitter)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column', alignItems: 'flex-end' }}>
                      <Chip 
                        label={getTaskStatusText(task)}
                        color={getTaskStatusColor(task)}
                        size="small"
                      />
                      <Chip 
                        label={VALIDATION_STATUS[task.model.status]}
                        size="small"
                        sx={{ bgcolor: VALIDATION_STATUS_COLORS[task.model.status], color: 'white' }}
                      />
                    </Box>
                  </Box>

                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Typography sx={{ fontWeight: 500 }}>Model Details</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Description sx={{ mr: 1, fontSize: 16 }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Description:</Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                            {task.model.description || 'No description provided'}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <OpenInNew sx={{ mr: 1, fontSize: 16 }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>IPFS Hash:</Typography>
                          </Box>
                          <Typography 
                            variant="body2" 
                            color="primary" 
                            sx={{ 
                              ml: 3, 
                              cursor: 'pointer',
                              '&:hover': { textDecoration: 'underline' }
                            }}
                            onClick={() => window.open(`https://ipfs.io/ipfs/${task.model.ipfsHash}`, '_blank')}
                          >
                            {task.model.ipfsHash}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Person sx={{ mr: 1, fontSize: 16 }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Submitter:</Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                            {formatAddress(task.model.submitter)}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Schedule sx={{ mr: 1, fontSize: 16 }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>Submitted:</Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                            {new Date(task.model.timestamp * 1000).toLocaleString()}
                          </Typography>
                        </Grid>
                      </Grid>
                    </AccordionDetails>
                  </Accordion>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <AccessTime sx={{ mr: 1, fontSize: 16 }} />
                        <Typography variant="body2">
                          Deadline: {new Date(task.deadline * 1000).toLocaleString()}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body2" 
                        color={isTaskExpired(task.deadline) ? 'error.main' : 'warning.main'}
                        sx={{ fontWeight: 500 }}
                      >
                        {formatTimeRemaining(task.deadline)}
                      </Typography>
                    </Box>
                    
                    {!task.completed && !isTaskExpired(task.deadline) && (
                      <Button
                        variant="contained"
                        onClick={() => openValidationDialog(task)}
                        startIcon={<CheckCircle />}
                      >
                        Validate Model
                      </Button>
                    )}
                    
                    {task.completed && (
                      <Chip 
                        icon={task.isValid ? <CheckCircle /> : <Cancel />}
                        label={task.isValid ? 'Validated' : 'Rejected'}
                        color={task.isValid ? 'success' : 'error'}
                      />
                    )}
                  </Box>

                  {task.completed && task.validationReport && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>Validation Report:</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {task.validationReport}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Validation Dialog */}
      <Dialog 
        open={validationDialog.open} 
        onClose={closeValidationDialog} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          Validate Model: {validationDialog.task?.model.name}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Please review the model and provide your validation decision.
            </Typography>
            <Button
              variant="outlined"
              startIcon={<OpenInNew />}
              onClick={() => window.open(`https://ipfs.io/ipfs/${validationDialog.task?.model.ipfsHash}`, '_blank')}
              sx={{ mt: 1 }}
            >
              View Model on IPFS
            </Button>
          </Box>

          <FormControl component="fieldset" sx={{ mb: 3 }}>
            <FormLabel component="legend" sx={{ fontWeight: 500 }}>Validation Decision</FormLabel>
            <RadioGroup
              value={validationForm.isValid}
              onChange={(e) => setValidationForm({ ...validationForm, isValid: e.target.value })}
            >
              <FormControlLabel 
                value="true" 
                control={<Radio />} 
                label="✅ Valid - Model meets requirements" 
              />
              <FormControlLabel 
                value="false" 
                control={<Radio />} 
                label="❌ Invalid - Model has issues" 
              />
            </RadioGroup>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Validation Report"
            placeholder="Provide detailed feedback about the model validation..."
            value={validationForm.report}
            onChange={(e) => setValidationForm({ ...validationForm, report: e.target.value })}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeValidationDialog} disabled={submitting}>
            Cancel
          </Button>
          <Button 
            onClick={handleValidationSubmit} 
            variant="contained"
            disabled={submitting || !validationForm.isValid || !validationForm.report.trim()}
          >
            {submitting ? 'Submitting...' : 'Submit Validation'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ValidationTasks;