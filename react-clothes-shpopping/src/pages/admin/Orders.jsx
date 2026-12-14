import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import { Visibility as VisibilityIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useBulkSelect, SelectCell } from '../../utils/bulkSelect';
import { orderAPI } from '../../services/api';

export const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAll();
      setOrders(response.data);
    } catch (err) {
      setError('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(orders, () => fetchOrders(), (e) => setError('Bulk delete failed'));

  const handleView = async (order) => {
    try {
      const response = await orderAPI.getById(order.id);
      setSelectedOrder(response.data);
      const allowed = ['pending', 'confirmed', 'processing', 'shipped', 'canceled'];
      setStatus(allowed.includes(response.data.status) ? response.data.status : 'shipped');
      setOpen(true);
    } catch (err) {
      setError('Failed to fetch order details');
    }
  };

  const handleStatusUpdate = async () => {
    try {
      await orderAPI.updateStatus(selectedOrder.id, { status });
      setOpen(false);
      fetchOrders();
    } catch (err) {
      setError('Failed to update order status');
    }
  };

  const handleDelete = async (order) => {
    if (!window.confirm(`Delete order ${order.order_number}? This removes the order, items, payment and delivery records.`)) return;
    try {
      await orderAPI.delete(order.id);
      fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete order');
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
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
        <Typography variant="h4">Orders Management</Typography>
        {selected.size > 0 && (
          <Button variant="contained" color="error" onClick={() => bulkDelete(orderAPI.delete, 'orders')}>
            Delete Selected ({selected.size})
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <SelectCell checked={orders.length > 0 && selected.size === orders.length} indeterminate={selected.size > 0 && selected.size < orders.length} onChange={toggleAll} />
              <TableCell>Order #</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <SelectCell checked={selected.has(order.id)} onChange={() => toggle(order.id)} />
                <TableCell>{order.order_number}</TableCell>
                <TableCell>{order.user?.name}</TableCell>
                <TableCell>${order.total_amount}</TableCell>
                <TableCell>
                  <Chip
                    label={order.status}
                    color={getStatusColor(order.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleView(order)}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDelete(order)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth={false} fullWidth>
        <DialogTitle>Order Details - {selectedOrder?.order_number}</DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Order Information</Typography>
                    <Typography><strong>Customer:</strong> {selectedOrder.user?.name}</Typography>
                    <Typography><strong>Email:</strong> {selectedOrder.user?.email}</Typography>
                    <Typography><strong>Phone:</strong> {selectedOrder.user?.phone}</Typography>
                    <Typography><strong>Subtotal:</strong> ${selectedOrder.subtotal}</Typography>
                    <Typography><strong>Discount:</strong> ${selectedOrder.discount}</Typography>
                    <Typography><strong>Delivery Fee:</strong> ${selectedOrder.delivery_fee}</Typography>
                    <Typography variant="h6"><strong>Total:</strong> ${selectedOrder.total_amount}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Shipping Address</Typography>
                    {selectedOrder.shippingAddress && (
                      <>
                        <Typography><strong>Recipient:</strong> {selectedOrder.shippingAddress.recipient_name}</Typography>
                        <Typography><strong>Phone:</strong> {selectedOrder.shippingAddress.phone}</Typography>
                        <Typography><strong>Address:</strong> {selectedOrder.shippingAddress.address}</Typography>
                        <Typography><strong>District:</strong> {selectedOrder.shippingAddress.district}</Typography>
                        <Typography><strong>Sector:</strong> {selectedOrder.shippingAddress.sector}</Typography>
                      </>
                    )}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>Order Items</Typography>
                    {selectedOrder.items?.map((item, index) => (
                      <Box key={index} sx={{ mb: 1, borderBottom: '1px solid #eee', pb: 1 }}>
                        <Typography><strong>Product:</strong> {item.productVariant?.product?.name}</Typography>
                        <Typography><strong>Variant:</strong> {item.productVariant?.size} - {item.productVariant?.color}</Typography>
                        <Typography><strong>Quantity:</strong> {item.quantity}</Typography>
                        <Typography><strong>Price:</strong> ${item.unit_price}</Typography>
                        <Typography><strong>Subtotal:</strong> ${item.subtotal}</Typography>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="h6">Update Status</Typography>
                <Select
                  fullWidth
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  sx={{ mt: 1 }}
                >
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="confirmed">Confirmed</MenuItem>
                  <MenuItem value="processing">Processing</MenuItem>
                  <MenuItem value="shipped">Shipped</MenuItem>
                  <MenuItem value="canceled">Canceled</MenuItem>
                </Select>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Close</Button>
          <Button onClick={handleStatusUpdate} variant="contained">
            Update Status
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
