import React from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Avatar,
  CssBaseline,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Block } from '@mui/icons-material';

export const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <Container component="main" maxWidth="sm">
      <CssBaseline />
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Avatar sx={{ m: 1, bgcolor: 'error.main', width: 80, height: 80 }}>
          <Block sx={{ fontSize: 48 }} />
        </Avatar>
        <Typography component="h1" variant="h4" sx={{ mt: 3, fontWeight: 700 }}>
          Access Denied
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          You do not have permission to access this page. Please contact your administrator if you believe this is an error.
        </Typography>
        <Paper elevation={3} sx={{ mt: 4, p: 4, width: '100%', textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/')}
            sx={{ mt: 2, px: 4 }}
          >
            Go to Home
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate(-1)}
            sx={{ mt: 2, ml: 2, px: 4 }}
          >
            Go Back
          </Button>
        </Paper>
      </Box>
    </Container>
  );
};
