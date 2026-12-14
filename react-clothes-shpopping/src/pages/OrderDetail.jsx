import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { ArrowBack, LocalShipping, Payment, Cancel } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { orderAPI } from '../services/api';
import { useToast } from '../utils/toast';

export const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast, ToastComponent } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelDialog, setCancelDialog] = useState(false);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getById(id);
      setOrder(response.data);
    } catch (err) {
      setError('Failed to fetch order details');
      showToast('Failed to fetch order details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    try {
      await orderAPI.cancel(id);
      showToast('Order cancelled successfully', 'success');
      setCancelDialog(false);
      fetchOrder();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel order');
      showToast('Failed to cancel order', 'error');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      confirmed: 'info',
      processing: 'primary',
      shipped: 'secondary',
      delivered: 'success',
      canceled: 'error',
    };
    return colors[status] || 'default';
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !order) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 4 }}>{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <ToastComponent />
      <Box sx={{ mt: 4, mb: 4 }}>
        <IconButton onClick={() => navigate('/orders')} sx={{ mb: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" component="h1" fontWeight={700}>
          Order #{order?.order_number}
        </Typography>
      </Box>

      {order && (
        <Grid container spacing={3}>
          {/* Order Status */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Order Status
                  </Typography>
                  <Chip
                    label={order.status.toUpperCase()}
                    color={getStatusColor(order.status)}
                    size="large"
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Order Date: {new Date(order.created_at).toLocaleDateString()}
                  </Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Order Items */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Order Items
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {order.items?.map((item, index) => (
                <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: index < order.items.length - 1 ? '1px solid #eee' : 'none' }}>
                  <Grid container spacing={2}>
                    <Grid item xs={3}>
                      <img
                        src={item.productVariant?.product?.images?.[0]?.image_url || '/placeholder.jpg'}
                        alt={item.productVariant?.product?.name}
                        style={{ width: '100%', borderRadius: 8, objectFit: 'cover' }}
                      />
                    </Grid>
                    <Grid item xs={9}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {item.productVariant?.product?.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.productVariant?.size} - {item.productVariant?.color}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Quantity: {item.quantity}
                      </Typography>
                      <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                        ${item.subtotal.toFixed(2)}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              ))}
            </Paper>
          </Grid>

          {/* Order Summary */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Subtotal</Typography>
                <Typography>${order.subtotal.toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Discount</Typography>
                <Typography color="success">-${order.discount.toFixed(2)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography>Delivery Fee</Typography>
                <Typography>${order.delivery_fee.toFixed(2)}</Typography>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6" fontWeight={700}>
                  Total
                </Typography>
                <Typography variant="h6" color="primary" fontWeight={700}>
                  ${order.total_amount.toFixed(2)}
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Shipping Address */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocalShipping />
                Shipping Address
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {order.shippingAddress && (
                <Box>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {order.shippingAddress.recipient_name}
                  </Typography>
                  <Typography variant="body2">{order.shippingAddress.phone}</Typography>
                  <Typography variant="body2">{order.shippingAddress.address}</Typography>
                  <Typography variant="body2">
                    {order.shippingAddress.district}, {order.shippingAddress.sector}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Payment Information */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Payment />
                Payment Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {order.payment && (
                <Box>
                  <Typography variant="body2">
                    <strong>Method:</strong> {order.payment.method}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Status:</strong>{' '}
                    <Chip
                      label={order.payment.status}
                      color={order.payment.status === 'successful' ? 'success' : 'warning'}
                      size="small"
                    />
                  </Typography>
                  <Typography variant="body2">
                    <strong>Reference:</strong> {order.payment.payment_reference}
                  </Typography>
                  {order.payment.paid_at && (
                    <Typography variant="body2">
                      <strong>Paid At:</strong> {new Date(order.payment.paid_at).toLocaleString()}
                    </Typography>
                  )}
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Order Status History */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Order Status History
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {order.statusHistories?.map((history, index) => (
                <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: index < order.statusHistories.length - 1 ? '1px solid #eee' : 'none' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Chip
                      label={history.status.toUpperCase()}
                      color={getStatusColor(history.status)}
                      size="small"
                    />
                    <Typography variant="body2" color="text.secondary">
                      {new Date(history.changed_at).toLocaleString()}
                    </Typography>
                  </Box>
                  {history.notes && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {history.notes}
                    </Typography>
                  )}
                </Box>
              ))}
            </Paper>
          </Grid>

          {/* Cancel Order Button */}
          {order.status === 'pending' && (
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="error"
                onClick={() => setCancelDialog(true)}
                fullWidth
                sx={{ py: 1.5 }}
                startIcon={<Cancel />}
              >
                Cancel Order
              </Button>
            </Grid>
          )}
        </Grid>
      )}

      {/* Cancel Order Confirmation Dialog */}
      <Dialog open={cancelDialog} onClose={() => setCancelDialog(false)}>
        <DialogTitle>Cancel Order</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel this order? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog(false)}>No, Keep Order</Button>
          <Button onClick={handleCancelOrder} color="error" variant="contained">
            Yes, Cancel Order
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
