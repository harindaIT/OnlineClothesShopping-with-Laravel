import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Avatar,
  CssBaseline,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../utils/toast';
import { Lock } from '@mui/icons-material';

export const ChangePassword = () => {
  const navigate = useNavigate();
  const { changePassword } = useAuth();
  const { showToast, ToastComponent } = useToast();
  const [formData, setFormData] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.password_confirmation) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await changePassword(formData);
      showToast('Password changed successfully!', 'success');
      navigate('/customer/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
      showToast('Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <ToastComponent />
      <CssBaseline />
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: 'primary.main', width: 56, height: 56 }}>
          <Lock sx={{ fontSize: 32 }} />
        </Avatar>
        <Typography component="h1" variant="h4" sx={{ mt: 2, fontWeight: 700 }}>
          Change Password
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Update your account password
        </Typography>
        <Paper elevation={3} sx={{ mt: 4, p: 4, width: '100%' }}>
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Current Password"
              name="current_password"
              type="password"
              value={formData.current_password}
              onChange={handleChange}
              margin="normal"
              required
              autoComplete="current-password"
              size="medium"
            />
            <TextField
              fullWidth
              label="New Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              margin="normal"
              required
              autoComplete="new-password"
              size="medium"
              helperText="Minimum 8 characters, at least one uppercase, one number, and one special character"
            />
            <TextField
              fullWidth
              label="Confirm New Password"
              name="password_confirmation"
              type="password"
              value={formData.password_confirmation}
              onChange={handleChange}
              margin="normal"
              required
              autoComplete="new-password"
              size="medium"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={loading}
            >
              {loading ? 'Changing...' : 'Change Password'}
            </Button>
            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Button
                variant="text"
                onClick={() => navigate('/customer/profile')}
              >
                Back to Profile
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};
