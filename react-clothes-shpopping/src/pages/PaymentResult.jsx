import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import { CheckCircle, Cancel, Home, Reorder } from '@mui/icons-material';
import { paymentAPI } from '../services/api';

export const PaymentResult = () => {
  const { reference } = useParams();
  const navigate = useNavigate();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayment();
  }, [reference]);

  const loadPayment = async () => {
    try {
      const response = await paymentAPI.getByReference(reference);
      setPayment(response.data);
    } catch (err) {
      console.error('Failed to load payment:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!payment) {
    return (
      <Container sx={{ mt: 8 }}>
        <Alert severity="error">Payment not found</Alert>
      </Container>
    );
  }

  const isSuccess = payment.status === 'success';
  const isPending = payment.status === 'pending';

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 6, textAlign: 'center' }}>
        {isSuccess ? (
          <CheckCircle sx={{ fontSize: 80, color: 'success.main', mb: 3 }} />
        ) : isPending ? (
          <CircularProgress sx={{ fontSize: 80, mb: 3 }} />
        ) : (
          <Cancel sx={{ fontSize: 80, color: 'error.main', mb: 3 }} />
        )}

        <Typography variant="h4" component="h1" sx={{ mb: 2, fontWeight: 700 }}>
          {isSuccess ? 'Payment Successful!' : isPending ? 'Payment Pending' : 'Payment Failed'}
        </Typography>

        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Reference: {reference}
        </Typography>

        <Alert severity={isSuccess ? 'success' : isPending ? 'info' : 'error'} sx={{ mb: 4 }}>
          {isSuccess
            ? 'Your payment has been processed successfully.'
            : isPending
            ? 'Your payment is being processed. You will receive a confirmation shortly.'
            : 'Your payment could not be processed. Please try again.'}
        </Alert>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            startIcon={<Home />}
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </Button>
          <Button
            variant="outlined"
            startIcon={<Reorder />}
            onClick={() => navigate('/customer/orders')}
          >
            View Orders
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};
