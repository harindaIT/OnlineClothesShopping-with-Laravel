import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Alert,
  Link,
  Avatar,
  CssBaseline,
  CircularProgress,
  Button,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Error as ErrorIcon } from '@mui/icons-material';

export const VerifyEmail = () => {
  const navigate = useNavigate();
  const { id, hash } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/api/verify-email/${id}/${hash}`);
        setStatus('success');
        setMessage(response.data.message || 'Your email has been successfully verified!');
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Email verification failed or link has expired.');
      }
    };

    if (id && hash) {
      verifyEmail();
    } else {
      setStatus('error');
      setMessage('Invalid verification link.');
    }
  }, [id, hash]);

  return (
    <Container component="main" maxWidth="xs">
      <CssBaseline />
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Avatar
          sx={{
            m: 1,
            bgcolor: status === 'success' ? 'success.main' : status === 'error' ? 'error.main' : 'primary.main',
            width: 56,
            height: 56,
          }}
        >
          {status === 'loading' ? (
            <CircularProgress size={32} />
          ) : status === 'success' ? (
            <CheckCircle sx={{ fontSize: 32 }} />
          ) : (
            <ErrorIcon sx={{ fontSize: 32 }} />
          )}
        </Avatar>
        <Typography component="h1" variant="h4" sx={{ mt: 2, fontWeight: 700 }}>
          Email Verification
        </Typography>
        <Paper elevation={3} sx={{ mt: 4, p: 4, width: '100%', textAlign: 'center' }}>
          {status === 'loading' && (
            <Box>
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>Verifying your email...</Typography>
            </Box>
          )}
          {status === 'success' && (
            <Box>
              <Alert severity="success" sx={{ mb: 3 }}>{message}</Alert>
              <Button
                variant="contained"
                onClick={() => navigate('/login')}
                sx={{ mt: 2 }}
              >
                Proceed to Login
              </Button>
            </Box>
          )}
          {status === 'error' && (
            <Box>
              <Alert severity="error" sx={{ mb: 3 }}>{message}</Alert>
              <Button
                variant="outlined"
                onClick={() => navigate('/login')}
                sx={{ mt: 2 }}
              >
                Back to Login
              </Button>
            </Box>
          )}
        </Paper>
      </Box>
    </Container>
  );
};
