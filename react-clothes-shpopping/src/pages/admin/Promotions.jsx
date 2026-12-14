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
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { promotionAPI } from '../../services/api';
import { useBulkSelect, SelectCell } from '../../utils/bulkSelect';

export const AdminPromotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    discount_percentage: '',
    start_date: '',
    end_date: '',
    status: 'active',
  });

  useEffect(() => {
    fetchPromotions();
  }, []);

  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(promotions, () => fetchPromotions(), (e) => setError('Bulk delete failed'));

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      const response = await promotionAPI.getAll();
      setPromotions(response.data);
    } catch (err) {
      setError('Failed to fetch promotions');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (promotion = null) => {
    if (promotion) {
      setEditingPromotion(promotion);
      setFormData({
        name: promotion.name,
        description: promotion.description,
        discount_percentage: promotion.discount_percentage,
        start_date: promotion.start_date?.split('T')[0] || '',
        end_date: promotion.end_date?.split('T')[0] || '',
        status: promotion.status,
      });
    } else {
      setEditingPromotion(null);
      setFormData({
        name: '',
        description: '',
        discount_percentage: '',
        start_date: '',
        end_date: '',
        status: 'active',
      });
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingPromotion(null);
    setFormData({
      name: '',
      description: '',
      discount_percentage: '',
      start_date: '',
      end_date: '',
      status: 'active',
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
      if (editingPromotion) {
        await promotionAPI.update(editingPromotion.id, formData);
      } else {
        await promotionAPI.create(formData);
      }
      handleClose();
      fetchPromotions();
    } catch (err) {
      setError('Failed to save promotion');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this promotion?')) {
      try {
        await promotionAPI.delete(id);
        fetchPromotions();
      } catch (err) {
        setError('Failed to delete promotion');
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
        <Typography variant="h4">Promotions Management</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add Promotion
        </Button>
        {selected.size > 0 && (
          <Button variant="contained" color="error" onClick={() => bulkDelete(promotionAPI.delete, 'promotions')}>
            Delete Selected ({selected.size})
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <SelectCell checked={promotions.length > 0 && selected.size === promotions.length} indeterminate={selected.size > 0 && selected.size < promotions.length} onChange={toggleAll} />
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Discount</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>End Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {promotions.map((promotion) => (
              <TableRow key={promotion.id}>
                <SelectCell checked={selected.has(promotion.id)} onChange={() => toggle(promotion.id)} />
                <TableCell>{promotion.name}</TableCell>
                <TableCell>{promotion.description}</TableCell>
                <TableCell>{promotion.discount_percentage}%</TableCell>
                <TableCell>{new Date(promotion.start_date).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(promotion.end_date).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Chip
                    label={promotion.status}
                    color={promotion.status === 'active' ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpen(promotion)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(promotion.id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{editingPromotion ? 'Edit Promotion' : 'Add New Promotion'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Promotion Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            multiline
            rows={3}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Discount Percentage"
            name="discount_percentage"
            type="number"
            value={formData.discount_percentage}
            onChange={handleChange}
            required
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Start Date"
            name="start_date"
            type="date"
            value={formData.start_date}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="End Date"
            name="end_date"
            type="date"
            value={formData.end_date}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            select
            sx={{ mt: 2 }}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingPromotion ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
