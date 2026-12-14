import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Box, Chip, Button, TextField,
  MenuItem, Select, FormControl, InputLabel, Dialog, DialogTitle,
  DialogContent, DialogActions, CircularProgress, Alert, Grid,
} from '@mui/material';
import { inventoryAPI, productAPI, variantAPI } from '../../services/api';
import { useBulkSelect, SelectCell } from '../../utils/bulkSelect';
import { useToast } from '../../utils/toast';

const Header = ({ title, sub }) => (
  <Box sx={{ mb: 3 }}>
    <Typography variant="h5" fontWeight={700}>{title}</Typography>
    <Typography variant="body2" color="text.secondary">{sub}</Typography>
  </Box>
);

const stockChip = (qty) => {
  if (qty <= 0) return <Chip size="small" label="Out of Stock" color="error" />;
  if (qty <= 10) return <Chip size="small" label="Low Stock" color="warning" />;
  return <Chip size="small" label="In Stock" color="success" />;
};

const AdjustDialog = ({ open, onClose, variant, onDone }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ transaction_type: 'addition', quantity: '', notes: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setForm({ transaction_type: 'addition', quantity: '', notes: '' });
  }, [open]);

  const submit = async () => {
    setLoading(true);
    try {
      await inventoryAPI.adjust({
        product_variant_id: variant.id,
        quantity: parseInt(form.quantity),
        transaction_type: form.transaction_type,
        notes: form.notes || 'Manual adjustment',
      });
      showToast('Stock adjusted', 'success');
      onClose();
      onDone();
    } catch (e) {
      showToast(e.response?.data?.message || 'Adjust failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Adjust Stock — {variant?.product?.name} ({variant?.size} {variant?.color})</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">Current stock: <strong>{variant?.stock_quantity}</strong></Typography>
          </Grid>
          <Grid item xs={12}>
            <FormControl fullWidth size="small"><InputLabel>Type</InputLabel>
              <Select value={form.transaction_type} label="Type" onChange={(e) => setForm({ ...form, transaction_type: e.target.value })}>
                <MenuItem value="addition">Addition (new stock)</MenuItem>
                <MenuItem value="adjustment">Adjustment (correction)</MenuItem>
                <MenuItem value="return">Return</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth size="small" label="Quantity (+/-)" type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth size="small" label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={loading || !form.quantity}>Apply</Button>
      </DialogActions>
    </Dialog>
  );
};

// ---------- Stock Movements ----------
export const StockMovements = () => {
  const { showToast, ToastComponent } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [products, setProducts] = useState([]);
  const [recordOpen, setRecordOpen] = useState(false);
  const [recordForm, setRecordForm] = useState({ product_variant_id: '', transaction_type: 'addition', quantity: '', notes: '' });
  const [recordLoading, setRecordLoading] = useState(false);
  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(rows, () => fetchData(), (e) => showToast('Delete failed', 'error'));

  const variantOptions = products.flatMap((p) =>
    (p.variants || []).map((v) => ({ ...v, productName: p.name }))
  );

  const fetchProducts = async () => {
    try {
      const res = await productAPI.getAll();
      setProducts(res.data);
    } catch (e) { /* non-blocking */ }
  };

  const submitRecord = async () => {
    setRecordLoading(true);
    try {
      await inventoryAPI.adjust({
        product_variant_id: parseInt(recordForm.product_variant_id),
        quantity: parseInt(recordForm.quantity),
        transaction_type: recordForm.transaction_type,
        notes: recordForm.notes || 'Manual stock movement',
      });
      showToast('Movement recorded', 'success');
      setRecordOpen(false);
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to record movement', 'error');
    } finally {
      setRecordLoading(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (typeFilter) params.transaction_type = typeFilter;
      const res = await inventoryAPI.getAll(params);
      setRows(res.data);
    } catch (e) {
      showToast('Failed to load movements', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); fetchProducts(); }, [typeFilter]);

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <Header title="Stock Movements" sub="Every stock addition, reduction, adjustment or return — with who did it and when" />
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField size="small" label="Search product / SKU" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 240 }} />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Type</InputLabel>
          <Select value={typeFilter} label="Type" onChange={(e) => setTypeFilter(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            <MenuItem value="addition">Addition</MenuItem>
            <MenuItem value="adjustment">Adjustment</MenuItem>
            <MenuItem value="return">Return</MenuItem>
            <MenuItem value="sale">Sale</MenuItem>
          </Select>
        </FormControl>
        <Button variant="contained" onClick={fetchData}>Search</Button>
        <Button variant="outlined" color="success" onClick={() => { setRecordForm({ product_variant_id: '', transaction_type: 'addition', quantity: '', notes: '' }); setRecordOpen(true); }}>Record Movement</Button>
        {selected.size > 0 && <Button variant="contained" color="error" onClick={() => bulkDelete(inventoryAPI.delete, 'movements')}>Delete Selected ({selected.size})</Button>}
      </Box>
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <SelectCell checked={rows.length > 0 && selected.size === rows.length} indeterminate={selected.size > 0 && selected.size < rows.length} onChange={toggleAll} />
                <TableCell>Date</TableCell><TableCell>Product</TableCell><TableCell>Variant</TableCell>
                <TableCell>SKU</TableCell><TableCell>Type</TableCell><TableCell>Qty Change</TableCell>
                <TableCell>Before</TableCell><TableCell>After</TableCell><TableCell>By</TableCell><TableCell>Notes</TableCell><TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((t) => (
                <TableRow key={t.id} hover>
                  <SelectCell checked={selected.has(t.id)} onChange={() => toggle(t.id)} />
                  <TableCell>{new Date(t.created_at).toLocaleString()}</TableCell>
                  <TableCell>{t.product_variant?.product?.name}</TableCell>
                  <TableCell>{t.product_variant ? `${t.product_variant.size} - ${t.product_variant.color}` : '-'}</TableCell>
                  <TableCell>{t.product_variant?.sku}</TableCell>
                  <TableCell><Chip size="small" label={t.transaction_type} color={t.transaction_type === 'addition' ? 'success' : t.transaction_type === 'sale' ? 'info' : 'warning'} /></TableCell>
                  <TableCell>{t.quantity_change ?? t.quantity}</TableCell>
                  <TableCell>{t.previous_quantity ?? '-'}</TableCell>
                  <TableCell>{t.new_quantity ?? '-'}</TableCell>
                  <TableCell>{t.created_by?.name || '-'}</TableCell>
                  <TableCell>{t.notes || '-'}</TableCell>
                  <TableCell>
                    <Button size="small" color="error" onClick={async () => {
                      if (!window.confirm('Delete this stock movement record?')) return;
                      try { await inventoryAPI.delete(t.id); fetchData(); }
                      catch (e) { showToast('Delete failed', 'error'); }
                    }}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={10} align="center">No stock movements recorded</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={recordOpen} onClose={() => setRecordOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Record Stock Movement</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <FormControl fullWidth size="small"><InputLabel>Product Variant</InputLabel>
                <Select value={recordForm.product_variant_id} label="Product Variant" onChange={(e) => setRecordForm({ ...recordForm, product_variant_id: e.target.value })}>
                  {variantOptions.map((v) => (
                    <MenuItem key={v.id} value={v.id}>{v.productName} — {v.size} {v.color} (SKU: {v.sku}, Stock: {v.stock_quantity})</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth size="small"><InputLabel>Type</InputLabel>
                <Select value={recordForm.transaction_type} label="Type" onChange={(e) => setRecordForm({ ...recordForm, transaction_type: e.target.value })}>
                  <MenuItem value="addition">Addition (new stock)</MenuItem>
                  <MenuItem value="adjustment">Adjustment (correction)</MenuItem>
                  <MenuItem value="return">Return</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth size="small" label="Quantity (+/-)" type="number" value={recordForm.quantity} onChange={(e) => setRecordForm({ ...recordForm, quantity: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Notes (e.g. damaged, lost, received)" multiline rows={2} value={recordForm.notes} onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRecordOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={submitRecord} disabled={recordLoading || !recordForm.product_variant_id || !recordForm.quantity}>Record</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ---------- Low Stock ----------
export const LowStock = () => {
  const { showToast, ToastComponent } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState(10);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(rows, () => fetchData(), (e) => showToast('Delete failed', 'error'));

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await inventoryAPI.getAll({ low_stock: threshold });
      setRows(res.data);
    } catch (e) {
      showToast('Failed to load low stock', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [threshold]);

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <Header title="Low Stock Alerts" sub="Variants at or below the minimum threshold — restock before they run out" />
      <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
        <TextField size="small" label="Threshold (units)" type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)} sx={{ width: 180 }} />
        <Button variant="contained" onClick={fetchData}>Apply</Button>
        {selected.size > 0 && <Button variant="contained" color="error" onClick={() => bulkDelete(variantAPI.delete, 'variants')}>Delete Selected ({selected.size})</Button>}
      </Box>
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <SelectCell checked={rows.length > 0 && selected.size === rows.length} indeterminate={selected.size > 0 && selected.size < rows.length} onChange={toggleAll} />
                <TableCell>Product</TableCell><TableCell>Variant</TableCell><TableCell>SKU</TableCell>
                <TableCell>Stock Left</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((v) => (
                <TableRow key={v.id} hover>
                  <SelectCell checked={selected.has(v.id)} onChange={() => toggle(v.id)} />
                  <TableCell>{v.product?.name}</TableCell>
                  <TableCell>{v.size} - {v.color}</TableCell>
                  <TableCell>{v.sku}</TableCell>
                  <TableCell><strong>{v.stock_quantity}</strong></TableCell>
                  <TableCell>{stockChip(v.stock_quantity)}</TableCell>
                  <TableCell><Button size="small" variant="outlined" onClick={() => setAdjustTarget(v)}>Restock</Button></TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={6} align="center">No low-stock items — inventory is healthy</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <AdjustDialog open={!!adjustTarget} onClose={() => setAdjustTarget(null)} variant={adjustTarget} onDone={fetchData} />
    </Box>
  );
};

// ---------- Out of Stock ----------
export const OutOfStock = () => {
  const { showToast, ToastComponent } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [adjustTarget, setAdjustTarget] = useState(null);
  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(rows, () => fetchData(), (e) => showToast('Delete failed', 'error'));

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await inventoryAPI.getAll({ out_of_stock: 1, ...(search ? { search } : {}) });
      setRows(res.data);
    } catch (e) {
      showToast('Failed to load out-of-stock items', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <Header title="Out of Stock" sub="Variants with zero available quantity — unavailable for purchase until restocked" />
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <TextField size="small" label="Search product / SKU" value={search} onChange={(e) => setSearch(e.target.value)} sx={{ minWidth: 240 }} />
        <Button variant="contained" onClick={fetchData}>Search</Button>
        {selected.size > 0 && <Button variant="contained" color="error" onClick={() => bulkDelete(variantAPI.delete, 'variants')}>Delete Selected ({selected.size})</Button>}
      </Box>
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <SelectCell checked={rows.length > 0 && selected.size === rows.length} indeterminate={selected.size > 0 && selected.size < rows.length} onChange={toggleAll} />
                <TableCell>Product</TableCell><TableCell>Variant</TableCell><TableCell>SKU</TableCell>
                <TableCell>Stock</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((v) => (
                <TableRow key={v.id} hover>
                  <SelectCell checked={selected.has(v.id)} onChange={() => toggle(v.id)} />
                  <TableCell>{v.product?.name}</TableCell>
                  <TableCell>{v.size} - {v.color}</TableCell>
                  <TableCell>{v.sku}</TableCell>
                  <TableCell><strong>{v.stock_quantity}</strong></TableCell>
                  <TableCell>{stockChip(v.stock_quantity)}</TableCell>
                  <TableCell><Button size="small" variant="contained" color="success" onClick={() => setAdjustTarget(v)}>Restock</Button></TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={6} align="center">Nothing out of stock</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <AdjustDialog open={!!adjustTarget} onClose={() => setAdjustTarget(null)} variant={adjustTarget} onDone={fetchData} />
    </Box>
  );
};
