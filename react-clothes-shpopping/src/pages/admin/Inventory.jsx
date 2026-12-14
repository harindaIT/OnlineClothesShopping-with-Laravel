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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import { inventoryAPI, productAPI, variantAPI } from '../../services/api';

export const AdminInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_variant_id: '',
    transaction_type: 'addition',
    quantity: '',
    reference: '',
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAll();
      setProducts(response.data);
    } catch (err) {
      setError('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    setFormData({
      product_variant_id: '',
      transaction_type: 'addition',
      quantity: '',
      reference: '',
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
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
      await inventoryAPI.adjust(formData);
      handleClose();
      fetchProducts();
    } catch (err) {
      setError('Failed to adjust inventory');
    }
  };

  const getStockStatus = (stock) => {
    if (stock === 0) return { label: 'Out of Stock', color: 'error' };
    if (stock < 10) return { label: 'Low Stock', color: 'warning' };
    return { label: 'In Stock', color: 'success' };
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
        <Typography variant="h4">Inventory Management</Typography>
        <Button variant="contained" onClick={handleOpen}>
          Adjust Stock
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Variant</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Stock Quantity</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {products.flatMap((p) =>
              (p.variants || []).map((v) => {
                const status = getStockStatus(v.stock_quantity);
                return (
                  <TableRow key={v.id}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>{v.size} - {v.color}</TableCell>
                    <TableCell>{v.sku}</TableCell>
                    <TableCell>{v.stock_quantity}</TableCell>
                    <TableCell>
                      <Chip label={status.label} color={status.color} size="small" />
                    </TableCell>
                    <TableCell>
                      <Button size="small" color="error" onClick={async () => {
                        if (!window.confirm(`Delete variant ${v.sku} (${p.name} - ${v.size} ${v.color})?`)) return;
                        try {
                          await variantAPI.delete(v.id);
                          fetchProducts();
                        } catch (err) {
                          setError('Failed to delete variant');
                        }
                      }}>Delete</Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
            {products.length === 0 && (
              <TableRow><TableCell colSpan={6} align="center">No products found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>Adjust Inventory</DialogTitle>
        <DialogContent>
          <Select
            fullWidth
            name="product_variant_id"
            value={formData.product_variant_id}
            onChange={handleChange}
            displayEmpty
            sx={{ mt: 2 }}
          >
            <MenuItem value="">Select Product Variant</MenuItem>
            {products.map((product) =>
              product.variants?.map((variant) => (
                <MenuItem key={variant.id} value={variant.id}>
                  {product.name} - {variant.size} {variant.color} (Stock: {variant.stock_quantity})
                </MenuItem>
              ))
            )}
          </Select>
          <Select
            fullWidth
            name="transaction_type"
            value={formData.transaction_type}
            onChange={handleChange}
            sx={{ mt: 2 }}
          >
            <MenuItem value="addition">Add Stock</MenuItem>
            <MenuItem value="sale">Sale (Reduce)</MenuItem>
            <MenuItem value="return">Return (Add)</MenuItem>
            <MenuItem value="adjustment">Adjustment</MenuItem>
          </Select>
          <TextField
            fullWidth
            label="Quantity"
            name="quantity"
            type="number"
            value={formData.quantity}
            onChange={handleChange}
            required
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Reference/Notes"
            name="reference"
            value={formData.reference}
            onChange={handleChange}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            Adjust
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
