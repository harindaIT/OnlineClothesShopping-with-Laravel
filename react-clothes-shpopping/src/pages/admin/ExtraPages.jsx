import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Grid, Card, CardContent, Rating, Chip, Button,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, CircularProgress,
  Alert, Box, Paper, List, ListItem, ListItemText, Divider, Checkbox,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
} from '@mui/material';
import { reviewAPI, notificationAPI, securityAPI } from '../../services/api';
import { useBulkSelect } from '../../utils/bulkSelect';
import { useToast } from '../../utils/toast';
import { Delete, Edit, CheckCircle } from '@mui/icons-material';

export const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast, ToastComponent } = useToast();
  const { selected, toggle, bulkDelete } = useBulkSelect(reviews, () => load());

  const load = async () => {
    try {
      const res = await reviewAPI.getAllAdmin();
      setReviews(res.data);
    } catch (e) { setError('Failed to load reviews'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try { await reviewAPI.delete(id); showToast('Review deleted', 'success'); load(); }
    catch { showToast('Failed to delete', 'error'); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={800}>Review Management</Typography>
        {selected.size > 0 && (
          <Button variant="contained" color="error" onClick={() => bulkDelete(reviewAPI.delete, 'reviews')}>
            Delete Selected ({selected.size})
          </Button>
        )}
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {reviews.length === 0 ? <Alert severity="info">No reviews yet.</Alert> : (
        <Grid container spacing={2}>
          {reviews.map((r) => (
            <Grid item xs={12} md={6} key={r.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Checkbox size="small" checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                      <Typography fontWeight={700}>{r.product?.name || 'Product'}</Typography>
                    </Box>
                    <Rating value={r.rating} readOnly size="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>{r.comment}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    by {r.user?.name} • {new Date(r.created_at).toLocaleDateString()}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Chip size="small" label={r.status || 'pending'}
                      color={r.status === 'approved' ? 'success' : 'warning'} />
                  </Box>
                </CardContent>
                <Box sx={{ px: 2, pb: 2, display: 'flex', gap: 1 }}>
                  <Button size="small" startIcon={<Delete />} color="error" onClick={() => handleDelete(r.id)}>Delete</Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export const AdminNotifications = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try { const res = await notificationAPI.getAll(); setItems(res.data); }
    catch { /* empty */ }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const markRead = async (id) => { await notificationAPI.markAsRead(id); load(); };
  const markAll = async () => { await notificationAPI.markAllAsRead(); load(); };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;
  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4" fontWeight={800}>Notifications</Typography>
        <Button variant="outlined" onClick={markAll}>Mark All Read</Button>
      </Box>
      <Paper>
        {items.length === 0 ? <Box sx={{ p: 4, textAlign: 'center' }}><Typography color="text.secondary">No notifications.</Typography></Box> : (
          <List>
            {items.map((n, i) => (
              <React.Fragment key={n.id}>
                <ListItem button onClick={() => !n.read_at && markRead(n.id)}
                  sx={{ bgcolor: n.read_at ? 'transparent' : 'action.hover' }}>
                  <ListItemText
                    primary={n.title}
                    secondary={<>{n.message}<br /><Typography variant="caption" color="text.secondary">{new Date(n.created_at).toLocaleString()}</Typography></>}
                  />
                  {!n.read_at && <Chip size="small" color="primary" label="New" />}
                </ListItem>
                {i < items.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
};

export const SuspiciousActivities = () => {
  const { showToast, ToastComponent } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      if (search) params.search = search;
      const res = await securityAPI.getSuspicious(params);
      setRows(res.data.data || res.data);
    } catch (e) {
      showToast('Failed to load suspicious activities', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [typeFilter]);

  const act = async (fn, id, label) => {
    try { await fn(id); showToast(`${label} done`, 'success'); load(); }
    catch { showToast(`${label} failed`, 'error'); }
  };

  const typeColor = (t) => t === 'failed_login' ? 'error' : t === 'blocked_login' ? 'warning' : 'info';

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Suspicious Activities</Typography>
          <Typography variant="body2" color="text.secondary">Failed logins, blocked accounts and flagged behaviors</Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField size="small" label="Search email / IP / description" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 260 }} />
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ padding: '8px', borderRadius: 4, border: '1px solid #ccc' }}>
          <option value="">All types</option>
          <option value="failed_login">Failed Login</option>
          <option value="blocked_login">Blocked Login</option>
        </select>
        <Button variant="contained" onClick={load}>Search</Button>
      </Box>
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell><TableCell>User</TableCell><TableCell>Type</TableCell>
                <TableCell>Description</TableCell><TableCell>IP Address</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((a) => (
                <TableRow key={a.id} hover>
                  <TableCell>{new Date(a.created_at).toLocaleString()}</TableCell>
                  <TableCell>{a.user ? `${a.user.name} (${a.user.email})` : 'Unknown'}</TableCell>
                  <TableCell><Chip size="small" label={a.activity_type} color={typeColor(a.activity_type)} /></TableCell>
                  <TableCell>{a.description}</TableCell>
                  <TableCell>{a.ip_address || '-'}</TableCell>
                  <TableCell><Chip size="small" label={a.metadata?.status || 'open'} color={a.metadata?.status === 'resolved' ? 'success' : 'default'} /></TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {a.metadata?.status !== 'resolved' && (
                      <Button size="small" onClick={() => act(securityAPI.resolveActivity, a.id, 'Resolve')}>Resolve</Button>
                    )}
                    {a.user && a.user.status !== 'suspended' && (
                      <Button size="small" color="warning" onClick={() => act(securityAPI.blockUser, a.user.id, 'Block')}>Block</Button>
                    )}
                    {a.user && a.user.status === 'suspended' && (
                      <Button size="small" color="success" onClick={() => act(securityAPI.unblockUser, a.user.id, 'Unblock')}>Unblock</Button>
                    )}
                    <Button size="small" color="error" onClick={() => { if (window.confirm('Delete this record?')) act(securityAPI.deleteActivity, a.id, 'Delete'); }}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={7} align="center">No suspicious activities recorded</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
