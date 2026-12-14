import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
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
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { couponAPI } from '../../services/api';
import { useBulkSelect, SelectCell } from '../../utils/bulkSelect';

export const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'percentage',
    discount_value: '',
    usage_limit: '',
    expires_at: '',
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(coupons, () => fetchCoupons(), (e) => setError('Bulk delete failed'));

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const response = await couponAPI.getAll();
      setCoupons(response.data);
    } catch (err) {
      setError('Failed to fetch coupons');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (coupon = null) => {
    if (coupon) {
      setEditingCoupon(coupon);
      setFormData({
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        usage_limit: coupon.usage_limit,
        expires_at: coupon.expires_at?.split('T')[0] || '',
      });
    } else {
      setEditingCoupon(null);
      setFormData({
        code: '',
        discount_type: 'percentage',
        discount_value: '',
        usage_limit: '',
        expires_at: '',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingCoupon(null);
    setFormData({
      code: '',
      discount_type: 'percentage',
      discount_value: '',
      usage_limit: '',
      expires_at: '',
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCoupon) {
        await couponAPI.update(editingCoupon.id, formData);
      } else {
        await couponAPI.create(formData);
      }
      handleClose();
      fetchCoupons();
    } catch (err) {
      setError('Failed to save coupon');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      try {
        await couponAPI.delete(id);
        fetchCoupons();
      } catch (err) {
        setError('Failed to delete coupon');
      }
    }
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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Coupons Management</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add Coupon
        </Button>
        {selected.size > 0 && (
          <Button variant="contained" color="error" onClick={() => bulkDelete(couponAPI.delete, 'coupons')}>
            Delete Selected ({selected.size})
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <SelectCell checked={coupons.length > 0 && selected.size === coupons.length} indeterminate={selected.size > 0 && selected.size < coupons.length} onChange={toggleAll} />
              <TableCell>Code</TableCell>
              <TableCell>Discount Type</TableCell>
              <TableCell>Discount Value</TableCell>
              <TableCell>Usage Limit</TableCell>
              <TableCell>Used Count</TableCell>
              <TableCell>Expires At</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {coupons.map((coupon) => (
              <TableRow key={coupon.id}>
                <SelectCell checked={selected.has(coupon.id)} onChange={() => toggle(coupon.id)} />
                <TableCell>{coupon.code}</TableCell>
                <TableCell>{coupon.discount_type}</TableCell>
                <TableCell>
                  {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `$${coupon.discount_value}`}
                </TableCell>
                <TableCell>{coupon.usage_limit}</TableCell>
                <TableCell>{coupon.used_count || 0}</TableCell>
                <TableCell>{new Date(coupon.expires_at).toLocaleDateString()}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpen(coupon)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(coupon.id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingCoupon ? 'Edit Coupon' : 'Add New Coupon'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Coupon Code"
            name="code"
            value={formData.code}
            onChange={handleChange}
            required
            sx={{ mt: 2 }}
          />
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Discount Type</InputLabel>
            <Select
              name="discount_type"
              value={formData.discount_type}
              onChange={handleChange}
              label="Discount Type"
            >
              <MenuItem value="percentage">Percentage</MenuItem>
              <MenuItem value="fixed">Fixed Amount</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Discount Value"
            name="discount_value"
            type="number"
            value={formData.discount_value}
            onChange={handleChange}
            required
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Usage Limit"
            name="usage_limit"
            type="number"
            value={formData.usage_limit}
            onChange={handleChange}
            required
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Expires At"
            name="expires_at"
            type="date"
            value={formData.expires_at}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingCoupon ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
