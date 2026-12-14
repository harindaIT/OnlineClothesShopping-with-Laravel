import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  InputBase,
  Paper,
} from '@mui/material';
import {
  ShoppingCart,
  Person,
  Logout,
  Home,
  Category,
  History,
  Brightness4,
  Brightness7,
  Search,
  Menu as MenuIcon,
  LocationOn,
  LocalOffer,
  Star,
  Notifications,
  Lock,
} from '@mui/icons-material';
import { useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useCart } from '../hooks/useCart';
import { NotificationBell } from '../components/NotificationBell';

const drawerWidth = 240;

export const CustomerLayout = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const { getCartCount } = useCart();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = [
    { text: 'Home', icon: <Home />, path: '/' },
    { text: 'Shop', icon: <Category />, path: '/shop' },
    { text: 'Promotions', icon: <LocalOffer />, path: '/promotions' },
  ];

  if (isAuthenticated) {
    menuItems.push(
      { text: 'My Cart', icon: <ShoppingCart />, path: '/cart' },
      { text: 'My Orders', icon: <History />, path: '/customer/orders' },
      { text: 'My Reviews', icon: <Star />, path: '/customer/reviews' },
      { text: 'Notifications', icon: <Notifications />, path: '/customer/notifications' },
      { text: 'My Addresses', icon: <LocationOn />, path: '/customer/addresses' },
      { text: 'My Profile', icon: <Person />, path: '/customer/profile' },
      { text: 'Change Password', icon: <Lock />, path: '/customer/change-password' }
    );
  }

  const drawer = (
    <Box sx={{ width: drawerWidth }}>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}>
        <Typography variant="h6" fontWeight={700} color="primary">
          Clothes Shop
        </Typography>
      </Toolbar>
      <List sx={{ px: 2 }}>
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => {
              navigate(item.path);
              setMobileOpen(false);
            }}
            sx={{
              borderRadius: 2,
              mb: 1,
              '&:hover': {
                bgcolor: 'action.hover',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          boxShadow: 2,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography 
            variant="h6" 
            noWrap 
            component="div" 
            sx={{ 
              flexGrow: 1, 
              display: { xs: 'none', sm: 'block' },
              fontWeight: 700,
              cursor: 'pointer',
            }}
            onClick={() => navigate('/')}
          >
            Clothes Shop
          </Typography>
          
          <Paper
            component="form"
            sx={{ 
              p: '2px 4px',
              display: 'flex',
              alignItems: 'center',
              width: { xs: 'auto', sm: 400 },
              mr: 2,
              borderRadius: 2,
            }}
          >
            <InputBase
              sx={{ ml: 1, flex: 1 }}
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  navigate(`/search?q=${searchQuery}`);
                }
              }}
            />
            <IconButton type="button" sx={{ p: '10px' }} aria-label="search">
              <Search />
            </IconButton>
          </Paper>

          <IconButton color="inherit" onClick={toggleTheme} sx={{ mr: 1 }}>
            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          {isAuthenticated && <NotificationBell />}
          {isAuthenticated && (
            <IconButton color="inherit" onClick={() => navigate('/cart')} sx={{ mr: 1 }}>
              <Badge badgeContent={getCartCount()} color="secondary">
                <ShoppingCart />
              </Badge>
            </IconButton>
          )}
          {isAuthenticated ? (
            <>
              <Button
                color="inherit"
                onClick={() => navigate('/customer/profile')}
                sx={{
                  mr: 1,
                  display: { xs: 'none', sm: 'block' },
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                {user?.name}
              </Button>
              <IconButton color="inherit" onClick={logout} title="Logout">
                <Logout />
              </IconButton>
            </>
          ) : (
            <>
              <Button 
                color="inherit" 
                onClick={() => navigate('/login')}
                sx={{ mr: 1, textTransform: 'none', fontWeight: 600 }}
              >
                Login
              </Button>
              <Button 
                variant="contained" 
                onClick={() => navigate('/register')}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                Register
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 3 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
          bgcolor: 'background.default',
          minHeight: '100vh',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};
