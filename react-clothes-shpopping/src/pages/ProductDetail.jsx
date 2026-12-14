import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  CircularProgress,
  Rating,
  Divider,
  TextField,
} from '@mui/material';
import { ShoppingCart, Star } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI, reviewAPI } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../utils/toast';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showToast, ToastComponent } = useToast();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await productAPI.getById(id);
      setProduct(response.data);
      if (response.data.variants && response.data.variants.length > 0) {
        setSelectedVariant(response.data.variants[0].id);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      showToast('Please select a variant', 'error');
      return;
    }
    try {
      await addToCart({
        product_variant_id: selectedVariant,
        quantity,
      });
      showToast('Added to cart!', 'success');
      navigate('/cart');
    } catch (error) {
      showToast('Failed to add to cart', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please login to review', 'error');
      navigate('/login');
      return;
    }
    try {
      await reviewAPI.create({
        product_id: id,
        rating: reviewData.rating,
        comment: reviewData.comment,
      });
      showToast('Review submitted!', 'success');
      setReviewData({ rating: 5, comment: '' });
      fetchProduct();
    } catch (error) {
      showToast('Failed to submit review', 'error');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!product) {
    return <Typography>Product not found</Typography>;
  }

  return (
    <Container maxWidth="lg">
      <ToastComponent />
      <Box sx={{ mt: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardMedia
                component="img"
                height="400"
                image={product.images?.[0]?.image_url || '/placeholder.jpg'}
                alt={product.name}
              />
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h4" component="h1" gutterBottom>
              {product.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              {product.description}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="h5" color="primary">
                ${product.price}
              </Typography>
              {product.discount > 0 && (
                <Chip label={`${product.discount}% OFF`} color="secondary" />
              )}
            </Box>
            {product.average_rating > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Rating value={product.average_rating} precision={0.5} readOnly />
                <Typography variant="body2" sx={{ ml: 1 }}>
                  ({product.average_rating.toFixed(1)})
                </Typography>
              </Box>
            )}
            <Divider sx={{ my: 2 }} />
            {product.variants && product.variants.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <FormControl fullWidth>
                  <InputLabel>Select Variant</InputLabel>
                  <Select
                    value={selectedVariant}
                    label="Select Variant"
                    onChange={(e) => setSelectedVariant(e.target.value)}
                  >
                    {product.variants.map((variant) => (
                      <MenuItem
                        key={variant.id}
                        value={variant.id}
                        disabled={variant.stock_quantity <= 0}
                      >
                        {variant.size} - {variant.color} (Stock: {variant.stock_quantity})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            )}
            <Box sx={{ mb: 2 }}>
              <TextField
                type="number"
                label="Quantity"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value)))}
                inputProps={{ min: 1 }}
                fullWidth
              />
            </Box>
            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={<ShoppingCart />}
              onClick={handleAddToCart}
            >
              Add to Cart
            </Button>
          </Grid>
        </Grid>

        <Divider sx={{ my: 4 }} />

        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            Reviews
          </Typography>
          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((review) => (
              <Box key={review.id} sx={{ mb: 2, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Rating value={review.rating} readOnly size="small" />
                  <Typography variant="body2" sx={{ ml: 1 }}>
                    {review.user?.name}
                  </Typography>
                </Box>
                <Typography variant="body2">{review.comment}</Typography>
              </Box>
            ))
          ) : (
            <Typography variant="body2">No reviews yet</Typography>
          )}
        </Box>

        <Divider sx={{ my: 4 }} />

        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            Write a Review
          </Typography>
          <form onSubmit={handleReviewSubmit}>
            <Box sx={{ mb: 2 }}>
              <Rating
                value={reviewData.rating}
                onChange={(e, newValue) => setReviewData({ ...reviewData, rating: newValue })}
              />
            </Box>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Your Review"
              value={reviewData.comment}
              onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
              required
              sx={{ mb: 2 }}
            />
            <Button type="submit" variant="contained">
              Submit Review
            </Button>
          </form>
        </Box>
      </Box>
    </Container>
  );
};
