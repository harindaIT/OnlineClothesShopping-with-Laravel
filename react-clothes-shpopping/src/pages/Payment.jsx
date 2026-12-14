import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  CircularProgress,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import { paymentAPI, orderAPI } from '../services/api';
import { CreditCard, AccountBalanceWallet, PhoneAndroid } from '@mui/icons-material';

export const Payment = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('mtn_momo');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await paymentAPI.process({
        order_id: parseInt(orderId),
        method: paymentMethod,
        phone_number: ['mtn_momo', 'airtel_money'].includes(paymentMethod) ? phoneNumber : undefined,
        card_details: paymentMethod === 'card' ? cardDetails : null,
      });

      // Navigate to payment result page
      navigate(`/payment/result/${response.data.payment.payment_reference}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 6 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 4, fontWeight: 700, textAlign: 'center' }}>
          Payment
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }}>
          <FormLabel component="legend">Select Payment Method</FormLabel>
          <RadioGroup
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <FormControlLabel
              value="mtn_momo"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneAndroid />
                  <span>MTN Mobile Money</span>
                </Box>
              }
            />
            <FormControlLabel
              value="airtel_money"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PhoneAndroid />
                  <span>Airtel Money</span>
                </Box>
              }
            />
            <FormControlLabel
              value="card"
              control={<Radio />}
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CreditCard />
                  <span>Credit/Debit Card</span>
                </Box>
              }
            />
          </RadioGroup>
        </FormControl>

        {['mtn_momo', 'airtel_money'].includes(paymentMethod) && (
          <TextField
            fullWidth
            label="Mobile Money Phone Number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            required
            margin="normal"
            placeholder="07XXXXXXXX"
          />
        )}

        {paymentMethod === 'card' && (
          <Card sx={{ mb: 4 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                Card Details
              </Typography>
              <TextField
                fullWidth
                label="Card Number"
                value={cardDetails.cardNumber}
                onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                margin="normal"
                placeholder="1234 5678 9012 3456"
              />
              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <TextField
                  fullWidth
                  label="Expiry Date"
                  value={cardDetails.expiryDate}
                  onChange={(e) => setCardDetails({ ...cardDetails, expiryDate: e.target.value })}
                  placeholder="MM/YY"
                />
                <TextField
                  fullWidth
                  label="CVV"
                  value={cardDetails.cvv}
                  onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                  placeholder="123"
                />
              </Box>
            </CardContent>
          </Card>
        )}

        <Box sx={{ display: 'flex', gap: 2, mt: 4 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => navigate('/cart')}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={handlePayment}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Processing...' : 'Pay Now'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};
