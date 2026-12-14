import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Divider,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { orderAPI, paymentAPI, addressAPI, couponAPI } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../utils/toast';

export const Checkout = () => {
  const navigate = useNavigate();
  const { cart, loading: cartLoading, getCartTotal, fetchCart } = useCart();
  const { user } = useAuth();
  const { showToast, ToastComponent } = useToast();
  const [loading, setLoading] = useState(false);
  const [shippingData, setShippingData] = useState({
    recipient_name: user?.name || '',
    phone: user?.phone || '',
    district: '',
    sector: '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('mtn_momo');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [couponCode, setCouponCode] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [error, setError] = useState('');

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await couponAPI.validate({ code: couponCode });
      setCouponMsg(res.data.message || 'Coupon applied');
    } catch (err) {
      setCouponMsg(err.response?.data?.message || 'Invalid coupon');
    }
  };

  useEffect(() => {
    if (!cartLoading && (!cart || !cart.items || cart.items.length === 0)) {
      navigate('/cart');
    }
  }, [cart, cartLoading, navigate]);

  const handleShippingChange = (e) => {
    setShippingData({ ...shippingData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const addressResponse = await addressAPI.create({
        ...shippingData,
        is_default: false,
      });

      const orderResponse = await orderAPI.create({
        shipping_address_id: addressResponse.data.id,
        coupon_code: couponCode.trim() || null,
      });

      const order = orderResponse.data;

      const paymentResponse = await paymentAPI.process({
        order_id: order.id,
        method: paymentMethod,
        phone_number: ['mtn_momo', 'airtel_money'].includes(paymentMethod) ? phoneNumber : undefined,
      });

      if (paymentResponse.data.payment.status === 'successful') {
        showToast('Order placed successfully!', 'success');
        await fetchCart();
        navigate(`/checkout/confirmation/${order.id}`);
      } else {
        showToast('Payment failed', 'error');
      }
    } catch (err) {
      const backendError = (err.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(' | ') : null)
        || err.response?.data?.message
        || err.message
        || 'Checkout failed';
      setError(backendError);
      showToast(backendError, 'error');
      console.error('Checkout error:', err.response?.data || err);
    } finally {
      setLoading(false);
    }
  };

  const subtotal = getCartTotal();
  const deliveryFee = 5;
  const total = subtotal + deliveryFee;

  return (
    <Container maxWidth="lg">
      <ToastComponent />
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
          Checkout
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 4, borderRadius: 2 }}>
              <Typography variant="h6" gutterBottom fontWeight={700} sx={{ mb: 3 }}>
                Shipping Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Recipient Name"
                    name="recipient_name"
                    value={shippingData.recipient_name}
                    onChange={handleShippingChange}
                    required
                    size="medium"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="phone"
                    value={shippingData.phone}
                    onChange={handleShippingChange}
                    required
                    size="medium"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="District"
                    name="district"
                    value={shippingData.district}
                    onChange={handleShippingChange}
                    required
                    size="medium"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sector"
                    name="sector"
                    value={shippingData.sector}
                    onChange={handleShippingChange}
                    required
                    size="medium"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={shippingData.address}
                    onChange={handleShippingChange}
                    required
                    multiline
                    rows={3}
                    size="medium"
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 4 }} />

              <Typography variant="h6" gutterBottom fontWeight={700} sx={{ mb: 3 }}>
                Payment Method
              </Typography>
              {['mtn_momo', 'airtel_money'].includes(paymentMethod) && (
                <TextField
                  fullWidth
                  label="Mobile Money Phone Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  size="medium"
                  sx={{ mb: 2 }}
                  placeholder="07XXXXXXXX"
                />
              )}
              <RadioGroup
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <FormControlLabel 
                  value="mtn_momo" 
                  control={<Radio />} 
                  label="MTN Mobile Money"
                />
                <FormControlLabel 
                  value="airtel_money" 
                  control={<Radio />} 
                  label="Airtel Money"
                />
                <FormControlLabel 
                  value="card" 
                  control={<Radio />} 
                  label="Card Payment"
                />
              </RadioGroup>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={700}>
                  Order Summary
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Coupon Code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <Button variant="outlined" onClick={validateCoupon} sx={{ whiteSpace: 'nowrap' }}>
                    Apply
                  </Button>
                </Box>
                {couponMsg && (
                  <Typography variant="caption" color="success.main" sx={{ display: 'block', mb: 1 }}>
                    {couponMsg}
                  </Typography>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography>Subtotal:</Typography>
                  <Typography fontWeight={600}>${subtotal}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography>Delivery Fee:</Typography>
                  <Typography fontWeight={600}>${deliveryFee}</Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6" fontWeight={700}>Total:</Typography>
                  <Typography variant="h6" fontWeight={700} color="primary">
                    ${total}
                  </Typography>
                </Box>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  onClick={handleSubmit}
                  disabled={loading}
                  sx={{ py: 1.5, mt: 2 }}
                >
                  {loading ? <CircularProgress size={24} /> : 'Place Order'}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};
