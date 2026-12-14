import React from 'react';
import { Box, IconButton } from '@mui/material';
import { Brightness4, Brightness7 } from '@mui/icons-material';
import { useTheme } from '../contexts/ThemeContext';

export const ThemeToggleFab = () => {
  const { mode, toggleTheme } = useTheme();
  return (
    <Box sx={{ position: 'fixed', top: 16, right: 16, zIndex: 2000 }}>
      <IconButton
        onClick={toggleTheme}
        aria-label="toggle theme"
        sx={{ bgcolor: 'background.paper', boxShadow: 3, '&:hover': { bgcolor: 'action.hover' } }}
      >
        {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
      </IconButton>
    </Box>
  );
};
