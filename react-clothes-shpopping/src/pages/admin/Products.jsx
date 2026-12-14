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
  Grid,
  Alert,
  CircularProgress,
  Pagination,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import { productAPI, categoryAPI, brandAPI } from '../../services/api';
import { useBulkSelect, SelectCell } from '../../utils/bulkSelect';

export const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    brand_id: '',
    price: '',
    discount: '',
    status: 'available',
    is_featured: false,
    is_new_arrival: false,
    images: [],
    variants: [],
  });
  const [imagePreviews, setImagePreviews] = useState([]);
  const [variant, setVariant] = useState({ size: '', color: '', sku: '', stock_quantity: '' });
  const [variants, setVariants] = useState([]);
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchBrands();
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

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll();
      setCategories(response.data);
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await brandAPI.getAll();
      setBrands(response.data);
    } catch (err) {
      console.error('Failed to fetch brands');
    }
  };

  const handleOpen = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        category_id: product.category_id,
        brand_id: product.brand_id,
        price: product.price,
        discount: product.discount,
        status: product.status,
        is_featured: product.is_featured,
        is_new_arrival: product.is_new_arrival,
        images: [],
        variants: [],
      });
      setVariants(product.variants || []);
      setImagePreviews(product.images?.map(img => img.image_url || `http://localhost:8000/storage/${img.image_path}`) || []);
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        category_id: '',
        brand_id: '',
        price: '',
        discount: '',
        status: 'available',
        is_featured: false,
        is_new_arrival: false,
        images: [],
        variants: [],
      });
      setVariants([]);
      setImagePreviews([]);
    }
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      category_id: '',
      brand_id: '',
      price: '',
      discount: '',
      status: 'available',
      is_featured: false,
      is_new_arrival: false,
      images: [],
      variants: [],
    });
    setVariants([]);
    setImagePreviews([]);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData({ ...formData, images: files });

    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...previews]);
  };

  const handleAddVariant = () => {
    if (variant.size && variant.color && variant.sku && variant.stock_quantity) {
      setVariants([...variants, { ...variant }]);
      setVariant({ size: '', color: '', sku: '', stock_quantity: '' });
    }
  };

  const handleRemoveVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('category_id', formData.category_id);
      data.append('brand_id', formData.brand_id);
      data.append('price', formData.price);
      data.append('discount', formData.discount);
      data.append('status', formData.status);
      data.append('is_featured', formData.is_featured ? 1 : 0);
      data.append('is_new_arrival', formData.is_new_arrival ? 1 : 0);

      formData.images.forEach((image) => {
        if (image instanceof File) {
          data.append('images[]', image);
        }
      });

      variants.forEach((variant, index) => {
        data.append(`variants[${index}][size]`, variant.size);
        data.append(`variants[${index}][color]`, variant.color);
        data.append(`variants[${index}][sku]`, variant.sku);
        data.append(`variants[${index}][stock_quantity]`, variant.stock_quantity);
      });

      if (editingProduct) {
        data.append('_method', 'PUT');
        await productAPI.update(editingProduct.id, data);
      } else {
        await productAPI.create(data);
      }

      handleClose();
      fetchProducts();
    } catch (err) {
      const backendError = (err.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(' | ') : null)
        || err.response?.data?.message
        || 'Failed to save product';
      setError(backendError);
      console.error('Save product error:', err.response?.data || err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(id);
        fetchProducts();
      } catch (err) {
        setError('Failed to delete product');
      }
    }
  };

  const paginatedProducts = products.slice((page - 1) * perPage, page * perPage);
  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(paginatedProducts, () => fetchProducts(), (e) => setError('Bulk delete failed'));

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
        <Typography variant="h4">Products Management</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpen()}
        >
          Add Product
        </Button>
        {selected.size > 0 && (
          <Button variant="contained" color="error" onClick={() => bulkDelete(productAPI.delete, 'products')}>
            Delete Selected ({selected.size})
          </Button>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <SelectCell checked={paginatedProducts.length > 0 && selected.size === paginatedProducts.length} indeterminate={selected.size > 0 && selected.size < paginatedProducts.length} onChange={toggleAll} />
              <TableCell>Image</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Brand</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Discount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Featured</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedProducts.map((product) => (
              <TableRow key={product.id}>
                <SelectCell checked={selected.has(product.id)} onChange={() => toggle(product.id)} />
                <TableCell>
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={`http://localhost:8000/storage/${product.images[0].image_path}`}
                      alt={product.name}
                      style={{ width: 50, height: 50, objectFit: 'cover' }}
                    />
                  ) : (
                    <ImageIcon />
                  )}
                </TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.category?.name}</TableCell>
                <TableCell>{product.brand?.name}</TableCell>
                <TableCell>${product.price}</TableCell>
                <TableCell>{product.discount}%</TableCell>
                <TableCell>
                  <Chip
                    label={product.status}
                    color={product.status === 'available' ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {product.is_featured && <Chip label="Featured" color="primary" size="small" />}
                  {product.is_new_arrival && <Chip label="New" color="secondary" size="small" />}
                </TableCell>
                <TableCell>
                  <IconButton onClick={() => handleOpen(product)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(product.id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box display="flex" justifyContent="center" mt={3}>
        <Pagination
          count={Math.ceil(products.length / perPage)}
          page={page}
          onChange={(e, value) => setPage(value)}
        />
      </Box>

      <Dialog open={open} onClose={handleClose} maxWidth={false} fullWidth>
        <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Product Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  label="Category"
                  required
                >
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Brand</InputLabel>
                <Select
                  name="brand_id"
                  value={formData.brand_id}
                  onChange={handleChange}
                  label="Brand"
                  required
                >
                  {brands.map((brand) => (
                    <MenuItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Price"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Discount (%)"
                name="discount"
                type="number"
                value={formData.discount}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="Status"
                >
                  <MenuItem value="available">Available</MenuItem>
                  <MenuItem value="out_of_stock">Out of Stock</MenuItem>
                  <MenuItem value="discontinued">Discontinued</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
              />
            </Grid>
            <Grid item xs={12}>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
              />
              <Box display="flex" gap={1} mt={1} flexWrap="wrap">
                {imagePreviews.map((preview, index) => (
                  <img
                    key={index}
                    src={preview}
                    alt="Preview"
                    style={{ width: 80, height: 80, objectFit: 'cover' }}
                  />
                ))}
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="h6">Product Variants</Typography>
              <Grid container spacing={2} mt={1}>
                <Grid item xs={3}>
                  <TextField
                    fullWidth
                    label="Size"
                    value={variant.size}
                    onChange={(e) => setVariant({ ...variant, size: e.target.value })}
                  />
                </Grid>
                <Grid item xs={3}>
                  <TextField
                    fullWidth
                    label="Color"
                    value={variant.color}
                    onChange={(e) => setVariant({ ...variant, color: e.target.value })}
                  />
                </Grid>
                <Grid item xs={3}>
                  <TextField
                    fullWidth
                    label="SKU"
                    value={variant.sku}
                    onChange={(e) => setVariant({ ...variant, sku: e.target.value })}
                  />
                </Grid>
                <Grid item xs={2}>
                  <TextField
                    fullWidth
                    label="Stock"
                    type="number"
                    value={variant.stock_quantity}
                    onChange={(e) => setVariant({ ...variant, stock_quantity: e.target.value })}
                  />
                </Grid>
                <Grid item xs={1}>
                  <Button
                    variant="contained"
                    onClick={handleAddVariant}
                    fullWidth
                    sx={{ height: '56px' }}
                  >
                    +
                  </Button>
                </Grid>
              </Grid>
              <Box mt={2}>
                {variants.map((v, index) => (
                  <Chip
                    key={index}
                    label={`${v.size} - ${v.color} (${v.stock_quantity})`}
                    onDelete={() => handleRemoveVariant(index)}
                    sx={{ m: 0.5 }}
                  />
                ))}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingProduct ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
