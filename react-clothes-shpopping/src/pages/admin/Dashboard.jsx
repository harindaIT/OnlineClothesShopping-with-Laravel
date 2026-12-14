import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  List,
  ListItem,
  ListItemText,
  Chip,
  Divider,
} from '@mui/material';
import {
  ShoppingCart,
  People,
  Inventory,
  AttachMoney,
  Pending,
  Warning,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { reportAPI } from '../../services/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const response = await reportAPI.getDashboard();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const StatCard = ({ title, value, icon, color, bg }) => (
    <Card sx={{ height: 104, borderRadius: '10px', border: 1, borderColor: 'divider', boxShadow: '0 2px 6px rgba(20,36,66,0.06)' }}>
      <CardContent sx={{ p: '16px !important', height: '100%', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Box sx={{ width: 60, height: 60, borderRadius: '12px', bgcolor: bg || '#EEF1F7', display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0, '& svg': { fontSize: 28 } }}>
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.secondary' }} noWrap>
            {title}
          </Typography>
          <Typography sx={{ fontSize: 24, fontWeight: 700, color: 'text.primary', lineHeight: 1.2 }}>
            {value}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 28, fontWeight: 700, color: 'text.primary' }}>Dashboard</Typography>
          <Typography sx={{ fontSize: 14, fontWeight: 500, color: 'text.secondary' }}>Overview of your store performance</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: '8px' }}>
          {['7D', '30D', '3M', '1Y', 'Custom'].map((d, i) => (
            <Box key={d} sx={{
              width: 'auto', height: 34, px: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              bgcolor: i === 1 ? '#1673F9' : '#FFFFFF',
              color: i === 1 ? '#fff' : '#14213D',
              border: 1, borderColor: 'divider',
            }}>{d}</Box>
          ))}
        </Box>
      </Box>

      <Grid container spacing="10px" sx={{ mb: '16px' }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Customers" value={stats?.total_customers || 0} icon={<People />} color="#1673F9" bg="#E8F1FE" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Pending Orders" value={stats?.pending_orders || 0} icon={<Pending />} color="#F59E0B" bg="#FEF3E2" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Products" value={stats?.total_products || 0} icon={<Inventory />} color="#16A765" bg="#E6F7F0" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Successful Sales" value={stats?.total_successful_sales || 0} icon={<ShoppingCart />} color="#079B59" bg="#E6F7F0" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Orders" value={stats?.total_orders || 0} icon={<ShoppingCart />} color="#873CF5" bg="#F3EDFE" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Low Stock" value={Array.isArray(stats?.low_stock_products) ? stats.low_stock_products.length : (stats?.low_stock_products || 0)} icon={<Warning />} color="#EF4444" bg="#FDECEC" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Revenue" value={`$${parseFloat(stats?.total_revenue || 0).toFixed(2)}`} icon={<AttachMoney />} color="#0B9C59" bg="#E6F7F0" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Out of Stock" value={stats?.out_of_stock_products || 0} icon={<Warning />} color="#64748B" bg="#EEF1F7" />
        </Grid>
      </Grid>

      <Grid container spacing="14px" sx={{ mb: '16px' }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ borderRadius: '10px', overflow: 'hidden', border: 1, borderColor: 'divider' }}>
            <Box sx={{ height: 42, bgcolor: '#142442', display: 'flex', alignItems: 'center', px: 2 }}>
              <Typography sx={{ color: '#fff', fontSize: 14, fontWeight: 700 }}>Revenue by Category</Typography>
            </Box>
            <Box sx={{ p: '16px' }}>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={stats?.revenue_by_category || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                >
                  {(stats?.revenue_by_category || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ borderRadius: '10px', overflow: 'hidden', border: 1, borderColor: 'divider' }}>
            <Box sx={{ height: 42, bgcolor: '#142442', display: 'flex', alignItems: 'center', px: 2 }}>
              <Typography sx={{ color: '#fff', fontSize: 14, fontWeight: 700 }}>Monthly Sales Trend</Typography>
            </Box>
            <Box sx={{ p: '16px' }}>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={stats?.monthly_sales_trend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#1673F9" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1, mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: "10px", border: 1, borderColor: "divider", boxShadow: "0 2px 6px rgba(20,36,66,0.06)" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "text.primary", mb: 2 }}>Top-Selling Products</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats?.top_selling_products || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={140} />
                <Tooltip />
                <Bar dataKey="quantity" fill="#8884d8" name="Units Sold" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: "10px", border: 1, borderColor: "divider", boxShadow: "0 2px 6px rgba(20,36,66,0.06)" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "text.primary", mb: 2 }}>Inventory Status</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats?.inventory_status || []}
                  cx="50%" cy="50%" innerRadius={60} outerRadius={80}
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  dataKey="value"
                >
                  {(stats?.inventory_status || []).map((e, i) => (
                    <Cell key={i} fill={['#00C49F', '#FFBB28', '#FF8042'][i % 3]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "text.primary", mb: 2 }}>Sales Target</Typography>
            {(() => {
              const target = stats?.sales_target || 10000;
              const revenue = parseFloat(stats?.total_revenue || 0);
              const pct = Math.min(100, Math.round((revenue / target) * 100));
              return (
                <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                  <CircularProgress variant="determinate" value={pct} size={140} thickness={5} />
                  <Box sx={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="h5">{pct}%</Typography>
                    <Typography variant="caption" color="text.secondary">of ${target.toLocaleString()}</Typography>
                  </Box>
                </Box>
              );
            })()}
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Revenue: ${parseFloat(stats?.total_revenue || 0).toFixed(2)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: "10px", border: 1, borderColor: "divider", boxShadow: "0 2px 6px rgba(20,36,66,0.06)" }}>
            <Typography sx={{ fontSize: 15, fontWeight: 700, color: "text.primary", mb: 2 }}>Recent Orders</Typography>
            <TableContainer sx={{ maxHeight: 280 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>Order #</TableCell><TableCell>Customer</TableCell>
                    <TableCell>Total</TableCell><TableCell>Status</TableCell><TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(stats?.recent_orders || []).map((o) => (
                    <TableRow key={o.id} hover>
                      <TableCell>{o.order_number}</TableCell>
                      <TableCell>{o.user?.name}</TableCell>
                      <TableCell>${o.total_amount}</TableCell>
                      <TableCell><Chip size="small" label={o.status} color={o.status === 'delivered' ? 'success' : o.status === 'canceled' ? 'error' : 'warning'} /></TableCell>
                      <TableCell>{new Date(o.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {(stats?.recent_orders || []).length === 0 && (
                    <TableRow><TableCell colSpan={5} align="center">No orders yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, borderRadius: "10px", border: 1, borderColor: "divider", boxShadow: "0 2px 6px rgba(20,36,66,0.06)" }}>
        <Typography sx={{ fontSize: 15, fontWeight: 700, color: "text.primary", mb: 2 }}>Recent Activities</Typography>
        <List dense>
          {(stats?.recent_activities || []).map((a, i) => (
            <React.Fragment key={a.id}>
              <ListItem>
                <ListItemText
                  primary={`${a.user?.name || 'System'} — ${a.action} on ${a.target_table}`}
                  secondary={a.details || ''}
                />
                <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  {new Date(a.created_at).toLocaleString()}
                </Typography>
              </ListItem>
              {i < (stats?.recent_activities || []).length - 1 && <Divider />}
            </React.Fragment>
          ))}
          {(stats?.recent_activities || []).length === 0 && (
            <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
              No activities recorded yet
            </Typography>
          )}
        </List>
      </Paper>
    </Box>
  );
};
