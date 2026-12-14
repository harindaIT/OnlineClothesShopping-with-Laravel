import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import { LocalShipping, Inventory, CheckCircle, Receipt } from '@mui/icons-material';
import { orderAPI } from '../services/api';

const steps = [
  {
    label: 'Pending',
    icon: <Receipt />,
    description: 'Order placed and awaiting confirmation',
  },
  {
    label: 'Confirmed',
    icon: <CheckCircle />,
    description: 'Order confirmed and being prepared',
  },
  {
    label: 'Processing',
    icon: <Inventory />,
    description: 'Order is being processed',
  },
  {
    label: 'Shipped',
    icon: <LocalShipping />,
    description: 'Order has been shipped',
  },
  {
    label: 'Delivered',
    icon: <CheckCircle />,
    description: 'Order delivered successfully',
  },
];

export const TrackOrder = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const response = await orderAPI.getById(id);
      setOrder(response.data);
    } catch (err) {
      console.error('Failed to load order:', err);
    } finally {
      setLoading(false);
    }
  };

  const getActiveStep = (status) => {
    const statusMap = {
      pending: 0,
      confirmed: 1,
      processing: 2,
      shipped: 3,
      delivered: 4,
      cancelled: -1,
    };
    return statusMap[status] || 0;
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (!order) {
    return (
      <Container sx={{ mt: 8 }}>
        <Alert severity="error">Order not found</Alert>
      </Container>
    );
  }

  const activeStep = getActiveStep(order.status);

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 6 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 4, fontWeight: 700 }}>
          Track Order #{id}
        </Typography>

        <Box sx={{ mb: 4 }}>
          <Chip
            label={`Status: ${order.status.toUpperCase()}`}
            color={order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'error' : 'primary'}
            size="large"
          />
        </Box>

        {order.status === 'cancelled' ? (
          <Alert severity="error" sx={{ mt: 4 }}>
            This order has been cancelled.
          </Alert>
        ) : (
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel StepIconComponent={step.icon}>{step.label}</StepLabel>
                <StepContent>
                  <Typography>{step.description}</Typography>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        )}
      </Paper>
    </Container>
  );
};
