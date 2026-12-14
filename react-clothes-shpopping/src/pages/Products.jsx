import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Paper,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  CircularProgress,
  Rating,
  IconButton,
  Pagination,
  Fab,
  Slider,
  Collapse,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import { ShoppingCart, Star, FavoriteBorder, Favorite, FilterList } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { productAPI, categoryAPI, brandAPI } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useToast } from '../utils/toast';

export const Products = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showToast, ToastComponent } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category_id: '',
    brand_id: '',
    size: '',
    color: '',
    min_price: '',
    max_price: '',
    sort: 'newest',
  });
  const [favorites, setFavorites] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [cartProduct, setCartProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [cartQty, setCartQty] = useState(1);

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes, brandsRes] = await Promise.all([
        productAPI.getAll(filters),
        categoryAPI.getAll(),
        brandAPI.getAll(),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
      setBrands(brandsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value });
  };

  const handleAddToCart = (product) => {
    if (!product.variants || product.variants.length === 0) {
      showToast('No variants available', 'error');
      return;
    }
    setCartProduct(product);
    setSelectedVariant(product.variants[0].id);
    setCartQty(1);
  };

  const confirmAddToCart = async () => {
    try {
      await addToCart({
        product_variant_id: selectedVariant,
        quantity: cartQty,
      });
      showToast('Added to cart!', 'success');
      setCartProduct(null);
      navigate('/cart');
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to add to cart', 'error');
    }
  };

  const toggleFavorite = (productId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(productId)) {
        newFavorites.delete(productId);
      } else {
        newFavorites.add(productId);
      }
      return newFavorites;
    });
  };

  const ProductCard = ({ product }) => {
    const availableStock = product.variants?.reduce((acc, v) => acc + v.stock_quantity, 0) || 0;
    const isInStock = availableStock > 0;

    return (
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transition: 'transform 0.2s, box-shadow 0.2s',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: (theme) => theme.shadows[8],
          },
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            height="250"
            image={product.images?.[0]?.image_url || '/placeholder.jpg'}
            alt={product.name}
            sx={{
              cursor: 'pointer',
              objectFit: 'cover',
              bgcolor: 'grey.100',
            }}
            onClick={() => navigate(`/products/${product.id}`)}
          />
          <IconButton
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'background.paper',
              '&:hover': { bgcolor: 'background.paper' },
            }}
            onClick={() => toggleFavorite(product.id)}
          >
            {favorites.has(product.id) ? (
              <Favorite color="error" />
            ) : (
              <FavoriteBorder />
            )}
          </IconButton>
          {product.discount > 0 && (
            <Chip
              label={`${product.discount}% OFF`}
              size="small"
              color="secondary"
              sx={{
                position: 'absolute',
                top: 8,
                left: 8,
                fontWeight: 600,
              }}
            />
          )}
          {!isInStock && (
            <Chip
              label="Out of Stock"
              size="small"
              color="error"
              sx={{
                position: 'absolute',
                bottom: 8,
                left: 8,
                fontWeight: 600,
              }}
            />
          )}
          {product.is_featured && (
            <Chip
              label="Featured"
              size="small"
              color="primary"
              sx={{
                position: 'absolute',
                bottom: 8,
                right: 8,
                fontWeight: 600,
              }}
            />
          )}
        </Box>
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography
            gutterBottom
            variant="h6"
            component="div"
            sx={{
              fontWeight: 600,
              fontSize: '1.1rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {product.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {product.category?.name} • {product.brand?.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
            <Typography variant="h6" color="primary" fontWeight={700}>
              ${product.price}
            </Typography>
            {product.discount > 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ textDecoration: 'line-through' }}
              >
                ${(product.price * (1 + product.discount / 100)).toFixed(2)}
              </Typography>
            )}
          </Box>
          {product.average_rating > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
              <Rating value={product.average_rating} precision={0.5} readOnly size="small" />
              <Typography variant="body2" sx={{ ml: 1, fontSize: '0.875rem' }}>
                ({product.average_rating.toFixed(1)})
              </Typography>
            </Box>
          )}
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Available: {availableStock} units
            </Typography>
          </Box>
        </CardContent>
        <CardActions sx={{ p: 2, pt: 0 }}>
          <Button
            size="small"
            variant="contained"
            startIcon={<ShoppingCart />}
            onClick={() => handleAddToCart(product)}
            fullWidth
            sx={{ py: 1.2 }}
            disabled={!isInStock}
          >
            {isInStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </CardActions>
      </Card>
    );
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl">
      <ToastComponent />
      <Box sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
          All Products
        </Typography>
        
        {/* Filters */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterList />
            Filters
          </Typography>
          
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography>Basic Filters</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Search"
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    placeholder="Search products..."
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={filters.category_id}
                      label="Category"
                      onChange={(e) => handleFilterChange('category_id', e.target.value)}
                    >
                      <MenuItem value="">All Categories</MenuItem>
                      {categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Brand</InputLabel>
                    <Select
                      value={filters.brand_id}
                      label="Brand"
                      onChange={(e) => handleFilterChange('brand_id', e.target.value)}
                    >
                      <MenuItem value="">All Brands</MenuItem>
                      {brands.map((brand) => (
                        <MenuItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography>Product Filters</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Size</InputLabel>
                    <Select
                      value={filters.size}
                      label="Size"
                      onChange={(e) => handleFilterChange('size', e.target.value)}
                    >
                      <MenuItem value="">All Sizes</MenuItem>
                      <MenuItem value="XS">XS</MenuItem>
                      <MenuItem value="S">S</MenuItem>
                      <MenuItem value="M">M</MenuItem>
                      <MenuItem value="L">L</MenuItem>
                      <MenuItem value="XL">XL</MenuItem>
                      <MenuItem value="XXL">XXL</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Color</InputLabel>
                    <Select
                      value={filters.color}
                      label="Color"
                      onChange={(e) => handleFilterChange('color', e.target.value)}
                    >
                      <MenuItem value="">All Colors</MenuItem>
                      <MenuItem value="black">Black</MenuItem>
                      <MenuItem value="white">White</MenuItem>
                      <MenuItem value="red">Red</MenuItem>
                      <MenuItem value="blue">Blue</MenuItem>
                      <MenuItem value="green">Green</MenuItem>
                      <MenuItem value="yellow">Yellow</MenuItem>
                      <MenuItem value="brown">Brown</MenuItem>
                      <MenuItem value="gray">Gray</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Sort By</InputLabel>
                    <Select
                      value={filters.sort}
                      label="Sort By"
                      onChange={(e) => handleFilterChange('sort', e.target.value)}
                    >
                      <MenuItem value="newest">Newest Arrivals</MenuItem>
                      <MenuItem value="price_low">Price: Low to High</MenuItem>
                      <MenuItem value="price_high">Price: High to Low</MenuItem>
                      <MenuItem value="popular">Most Popular</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography>Price Range</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ px: 2 }}>
                <Typography gutterBottom>
                  Price Range: ${filters.min_price || 0} - ${filters.max_price || 1000}
                </Typography>
                <Slider
                  value={[Number(filters.min_price) || 0, Number(filters.max_price) || 1000]}
                  onChange={(e, newValue) => {
                    handleFilterChange('min_price', newValue[0]);
                    handleFilterChange('max_price', newValue[1]);
                  }}
                  valueLabelDisplay="auto"
                  min={0}
                  max={1000}
                  step={10}
                />
              </Box>
            </AccordionDetails>
          </Accordion>

          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => setFilters({ search: '', category_id: '', brand_id: '', size: '', color: '', min_price: '', max_price: '', sort: 'newest' })}
            >
              Clear All Filters
            </Button>
            <Button
              variant="contained"
              onClick={() => fetchData()}
            >
              Apply Filters
            </Button>
          </Box>
        </Paper>

        <Grid container spacing={3}>
          {products.map((product) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
        {products.length === 0 && (
          <Paper sx={{ p: 8, textAlign: 'center', mt: 4 }}>
            <Typography variant="h6" color="text.secondary">
              No products found matching your criteria
            </Typography>
            <Button
              variant="outlined"
              onClick={() => setFilters({ search: '', category_id: '', brand_id: '', size: '', color: '', min_price: '', max_price: '', sort: 'newest' })}
              sx={{ mt: 2 }}
            >
              Clear All Filters
            </Button>
          </Paper>
        )}
      </Box>

      {/* Add to Cart Dialog */}
      <Dialog open={!!cartProduct} onClose={() => setCartProduct(null)} maxWidth="xs" fullWidth>
        <DialogTitle>{cartProduct?.name}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Size / Color</InputLabel>
              <Select
                value={selectedVariant}
                label="Size / Color"
                onChange={(e) => setSelectedVariant(e.target.value)}
              >
                {cartProduct?.variants?.map((v) => (
                  <MenuItem key={v.id} value={v.id} disabled={v.stock_quantity <= 0}>
                    {v.size} - {v.color} {v.stock_quantity <= 0 ? '(Out of Stock)' : `(Stock: ${v.stock_quantity})`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              size="small"
              label="Quantity"
              type="number"
              value={cartQty}
              onChange={(e) => setCartQty(Math.max(1, parseInt(e.target.value) || 1))}
              inputProps={{ min: 1 }}
            />
            <Typography variant="body2" color="text.secondary">
              Price: ${cartProduct?.price}
              {cartProduct?.discount > 0 && ` (-${cartProduct.discount}%)`}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1, flexWrap: 'wrap' }}>
          <Button onClick={() => setCartProduct(null)}>Continue Shopping</Button>
          <Button variant="outlined" onClick={() => { setCartProduct(null); navigate('/cart'); }}>
            View Cart
          </Button>
          <Button variant="contained" onClick={confirmAddToCart} startIcon={<ShoppingCart />}>
            Add to Cart
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
