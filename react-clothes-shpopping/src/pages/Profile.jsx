import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Avatar,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  Divider,
  Tabs,
  Tab,
  Alert,
  Chip,
} from '@mui/material';
import { Person, Email, Phone, LocationOn, Lock, ShoppingBag } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../utils/toast';
import { authAPI } from '../services/api';

export const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { showToast, ToastComponent } = useToast();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      showToast('Profile updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.password !== passwordData.password_confirmation) {
      showToast('Passwords do not match', 'error');
      return;
    }
    setLoading(true);
    try {
      await authAPI.changePassword(passwordData);
      showToast('Password changed successfully', 'success');
      setPasswordData({
        current_password: '',
        password: '',
        password_confirmation: '',
      });
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <ToastComponent />
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
          My Profile
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card sx={{ borderRadius: 2, textAlign: 'center' }}>
              <CardContent>
                <Avatar
                  sx={{
                    width: 120,
                    height: 120,
                    margin: '0 auto',
                    bgcolor: 'primary.main',
                    fontSize: 48,
                    mb: 2
                  }}
                >
                  <Person sx={{ fontSize: 60 }} />
                </Avatar>
                <Typography variant="h6" gutterBottom fontWeight={700}>
                  {user?.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user?.email}
                </Typography>
                <Chip
                  label={user?.roles?.[0]?.name || 'User'}
                  color="primary"
                  sx={{ mt: 2 }}
                />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={8}>
            <Paper sx={{ borderRadius: 2 }}>
              <Tabs
                value={tabValue}
                onChange={(e, newValue) => setTabValue(newValue)}
                sx={{ borderBottom: 1, borderColor: 'divider' }}
              >
                <Tab label="Profile Information" icon={<Person />} />
                <Tab label="Change Password" icon={<Lock />} />
              </Tabs>
              <Box sx={{ p: 4 }}>
                {tabValue === 0 && (
                  <form onSubmit={handleSubmit}>
                    <Typography variant="h6" gutterBottom fontWeight={700} sx={{ mb: 3 }}>
                      Update Profile
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Full Name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          size="medium"
                          InputProps={{
                            startAdornment: <Person position="start" sx={{ mr: 1 }} />,
                          }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Email"
                          value={user?.email}
                          disabled
                          size="medium"
                          InputProps={{
                            startAdornment: <Email position="start" sx={{ mr: 1 }} />,
                          }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Phone Number"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          size="medium"
                          InputProps={{
                            startAdornment: <Phone position="start" sx={{ mr: 1 }} />,
                          }}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Address"
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          multiline
                          rows={3}
                          size="medium"
                          InputProps={{
                            startAdornment: <LocationOn position="start" sx={{ mr: 1 }} />,
                          }}
                        />
                      </Grid>
                    </Grid>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      sx={{ mt: 3, py: 1.5 }}
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={24} /> : 'Update Profile'}
                    </Button>
                  </form>
                )}
                {tabValue === 1 && (
                  <form onSubmit={handlePasswordSubmit}>
                    <Typography variant="h6" gutterBottom fontWeight={700} sx={{ mb: 3 }}>
                      Change Password
                    </Typography>
                    <Alert severity="info" sx={{ mb: 3 }}>
                      Password must be at least 8 characters with one uppercase letter, one number, and one special character.
                    </Alert>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Current Password"
                          name="current_password"
                          type="password"
                          value={passwordData.current_password}
                          onChange={handlePasswordChange}
                          required
                          size="medium"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="New Password"
                          name="password"
                          type="password"
                          value={passwordData.password}
                          onChange={handlePasswordChange}
                          required
                          size="medium"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Confirm New Password"
                          name="password_confirmation"
                          type="password"
                          value={passwordData.password_confirmation}
                          onChange={handlePasswordChange}
                          required
                          size="medium"
                        />
                      </Grid>
                    </Grid>
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      sx={{ mt: 3, py: 1.5 }}
                      disabled={loading}
                    >
                      {loading ? <CircularProgress size={24} /> : 'Change Password'}
                    </Button>
                  </form>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};
