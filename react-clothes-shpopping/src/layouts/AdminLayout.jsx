import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
  Avatar,
  Tooltip,
  Chip,
  TextField,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  ShoppingBag,
  Category,
  Sell,
  People,
  AdminPanelSettings,
  ReceiptLong,
  LocalShipping,
  Payment,
  MoneyOff,
  Inventory2,
  SwapHoriz,
  WarningAmber,
  Block,
  LocalOffer,
  CardGiftcard,
  RateReview,
  NotificationsActive,
  Assessment,
  PieChart,
  Group,
  ShoppingCart,
  ManageHistory,
  Security,
  ReportProblem,
  Settings,
  Logout,
  Brightness4,
  Brightness7,
  ExpandLess,
  ExpandMore,
} from '@mui/icons-material';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { NotificationBell } from '../components/NotificationBell';

const drawerWidth = 248;
const C_LIGHT = {
  sidebar: '#FFFFFF',
  sidebarHover: '#F4F6FB',
  active: '#1673F9',
  text: '#14213D',
  textMuted: '#64748B',
  chartHeader: '#142442',
  bg: '#F4F6FB',
  card: '#FFFFFF',
  border: '#E5EAF2',
  primary: '#1673F9',
};
const C_DARK = {
  sidebar: '#000000',
  sidebarHover: '#1C1F2E',
  active: '#1673F9',
  text: '#E6EBF5',
  textMuted: '#8A94AD',
  chartHeader: '#0E1B33',
  bg: '#0B1220',
  card: '#141B2D',
  border: '#2A2F3F',
  primary: '#1673F9',
};

const menuGroups = [
  {
    label: 'OVERVIEW',
    items: [
      { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
      { text: 'Sales Overview', icon: <Assessment />, path: '/admin/reports' },
    ],
  },
  {
    label: 'PRODUCT CATALOG',
    items: [
      { text: 'Products', icon: <ShoppingBag />, path: '/admin/products' },
      { text: 'Categories', icon: <Category />, path: '/admin/categories' },
      { text: 'Brands', icon: <Sell />, path: '/admin/brands' },
    ],
  },
  {
    label: 'CUSTOMER MANAGEMENT',
    items: [
      { text: 'Users & Customers', icon: <People />, path: '/admin/users' },
      { text: 'Roles & Permissions', icon: <AdminPanelSettings />, path: '/admin/users' },
    ],
  },
  {
    label: 'SALES & ORDERS',
    items: [
      { text: 'Orders', icon: <ReceiptLong />, path: '/admin/orders' },
      { text: 'Delivery Management', icon: <LocalShipping />, path: '/admin/deliveries' },
      { text: 'Payments', icon: <Payment />, path: '/admin/payments' },
      { text: 'Refunds', icon: <MoneyOff />, path: '/admin/refunds' },
    ],
  },
  {
    label: 'STOCK MANAGEMENT',
    items: [
      { text: 'Inventory Overview', icon: <Inventory2 />, path: '/admin/inventory' },
      { text: 'Stock Movements', icon: <SwapHoriz />, path: '/admin/stock-movements' },
      { text: 'Low Stock', icon: <WarningAmber />, path: '/admin/low-stock' },
      { text: 'Out of Stock', icon: <Block />, path: '/admin/out-of-stock' },
    ],
  },
  {
    label: 'MARKETING',
    items: [
      { text: 'Promotions', icon: <LocalOffer />, path: '/admin/promotions' },
      { text: 'Coupons', icon: <CardGiftcard />, path: '/admin/coupons' },
    ],
  },
  {
    label: 'CUSTOMER FEEDBACK',
    items: [
      { text: 'Reviews', icon: <RateReview />, path: '/admin/reviews' },
      { text: 'Notifications', icon: <NotificationsActive />, path: '/admin/notifications' },
    ],
  },
  {
    label: 'REPORTS & ANALYTICS',
    items: [
      { text: 'Sales Reports', icon: <Assessment />, path: '/admin/reports' },
      { text: 'Product & Category Reports', icon: <PieChart />, path: '/admin/reports' },
      { text: 'Customer Analytics', icon: <Group />, path: '/admin/reports' },
      { text: 'Inventory Reports', icon: <ShoppingCart />, path: '/admin/reports' },
    ],
  },
  {
    label: 'SYSTEM SECURITY',
    items: [
      { text: 'Audit Logs', icon: <ManageHistory />, path: '/admin/audit-logs' },
      { text: 'Suspicious Activities', icon: <ReportProblem />, path: '/admin/security/suspicious-activities' },
      { text: 'Settings', icon: <Settings />, path: '/admin/settings' },
    ],
  },
];

export const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();
  const C = mode === 'dark' ? C_DARK : C_LIGHT;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({});

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const toggleGroup = (label) => {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const isActive = (path) => location.pathname === path;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Brand header */}
      <Box
        sx={{
          height: 80,
          px: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            bgcolor: C.active,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            '& svg': { fontSize: 20 },
          }}
        >
          <AdminPanelSettings />
        </Box>
        <Box>
          <Typography sx={{ fontSize: 18, fontWeight: 800, color: C.text, lineHeight: 1.1 }}>
            Admin Control
          </Typography>
          <Typography sx={{ fontSize: 12, color: C.textMuted }}>
            Panel
          </Typography>
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', px: '10px', py: '14px' }}>
        {menuGroups.map((group) => (
          <Box key={group.label} sx={{ mb: 1 }}>
            <Typography
              sx={{
                px: '10px',
                py: '6px',
                display: 'block',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: C.textMuted,
              }}
            >
              {group.label}
            </Typography>
            {group.items.map((item) => {
              const active = isActive(item.path);
              return (
                <ListItemButton
                  key={item.text}
                  selected={active}
                  onClick={() => {
                    navigate(item.path);
                    setMobileOpen(false);
                  }}
                  sx={{
                    height: 47,
                    borderRadius: '8px',
                    mb: '7px',
                    px: '10px',
                    gap: '7px',
                    '&.Mui-selected': {
                      bgcolor: C.active,
                      color: '#fff',
                      '&:hover': { bgcolor: C.active },
                      '& .MuiListItemIcon-root': { color: '#fff' },
                    },
                    '&:hover': { bgcolor: C.sidebarHover },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 0, '& svg': { fontSize: 21 }, color: active ? '#fff' : C.textMuted }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{ sx: { fontSize: 13, fontWeight: active ? 700 : 500, color: active ? '#fff' : C.text } }}
                  />
                </ListItemButton>
              );
            })}
          </Box>
        ))}
      </Box>

      {/* User footer */}
      <Box sx={{ p: '16px', borderTop: `1px solid ${C.border}` }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: C.active, fontSize: 14, fontWeight: 700 }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: C.text }} noWrap>
              {user?.name || 'Administrator'}
            </Typography>
            <Typography sx={{ fontSize: 11, color: C.textMuted }} noWrap display="block">
              {user?.email}
            </Typography>
          </Box>
          <Tooltip title="Logout">
            <IconButton size="small" sx={{ color: C.textMuted }} onClick={logout}>
              <Logout fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Top App Bar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: '#FFFFFF',
          color: C.text,
          borderBottom: `1px solid ${C.border}`,
        }}
      >
        <Toolbar sx={{ height: 72, px: "32px", gap: 2, minHeight: "72px !important" }}>
          <TextField
            size="small"
            placeholder="Search orders, products, customers..."
            sx={{
              width: 420,
              maxWidth: '45%',
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                bgcolor: '#EEF1F7',
                fontSize: 13,
                height: 40,
                '& fieldset': { border: 'none' },
              },
            }}
          />
          <Box sx={{ flexGrow: 1 }} />
          <NotificationBell />
          <IconButton color="inherit" onClick={toggleTheme}>
            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: C.active, fontSize: 14, fontWeight: 700 }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </Avatar>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: C.text, display: { xs: 'none', sm: 'block' } }}>
              {user?.name || 'Admin'}
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, bgcolor: C.sidebar, borderRight: `1px solid ${C.border}` },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, bgcolor: C.sidebar, borderRight: `1px solid ${C.border}` },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: "20px",
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: "72px",
          bgcolor: C.bg,
          minHeight: "calc(100vh - 72px)",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};
