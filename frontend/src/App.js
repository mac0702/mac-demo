import React, { useState } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Container
} from '@mui/material';
import { Toaster } from 'react-hot-toast';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/Dashboard';
import ValidationTasks from './components/Tasks/ValidationTasks';
import StakingPanel from './components/Staking/StakingPanel';

// Create custom theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0'
    },
    secondary: {
      main: '#f57c00',
      light: '#ffb74d',
      dark: '#ef6c00'
    },
    success: {
      main: '#4caf50',
      light: '#81c784',
      dark: '#388e3c'
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff'
    }
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700
    },
    h5: {
      fontWeight: 600
    },
    h6: {
      fontWeight: 600
    }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
          border: '1px solid rgba(0, 0, 0, 0.05)',
          transition: 'all 0.3s ease'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500
        }
      }
    }
  }
});

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'tasks':
        return <ValidationTasks />;
      case 'staking':
        return <StakingPanel />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header currentPage={currentPage} onPageChange={setCurrentPage} />
        
        <Container 
          maxWidth="xl" 
          sx={{ 
            mt: 12, // Account for fixed header
            mb: 4,
            flex: 1
          }}
        >
          {renderCurrentPage()}
        </Container>
        
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#333',
              color: '#fff',
              borderRadius: '8px'
            },
            success: {
              iconTheme: {
                primary: '#4caf50',
                secondary: '#fff'
              }
            },
            error: {
              iconTheme: {
                primary: '#f44336',
                secondary: '#fff'
              }
            }
          }}
        />
      </Box>
    </ThemeProvider>
  );
}

export default App;