import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Typography, Box, Chip, Button, TextField,
  MenuItem, Select, FormControl, InputLabel, Dialog, DialogTitle,
  DialogContent, DialogActions, CircularProgress, Alert, Grid,
  Checkbox,
} from '@mui/material';
import { deliveryAPI, paymentAPI, refundAPI, orderAPI } from '../../services/api';
import { useToast } from '../../utils/toast';

const statusColor = (s) => ({
  pending: 'warning', confirmed: 'info', processing: 'info', shipped: 'primary',
  delivered: 'success', canceled: 'error', cancelled: 'error', failed: 'error',
  successful: 'success', paid: 'success', refunded: 'default',
  approved: 'success', rejected: 'error', picked_up: 'info', in_transit: 'primary',
  out_for_delivery: 'warning',
}[s] || 'default');

const PageHeader = ({ title, subtitle }) => (
  <Box sx={{ mb: 3 }}>
    <Typography variant="h5" fontWeight={700}>{title}</Typography>
    <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
  </Box>
);

const SearchBar = ({ value, onChange, placeholder }) => (
  <TextField size="small" label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} sx={{ minWidth: 240 }} />
);

const useBulkSelect = (items, onDeleted) => {
  const [selected, setSelected] = useState(new Set());
  const toggle = (id) => setSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected((prev) => prev.size === items.length && items.length > 0 ? new Set() : new Set(items.map((i) => i.id)));
  const clear = () => setSelected(new Set());
  const bulkDelete = async (apiFn, label) => {
    if (selected.size === 0) return;
    if (!window.confirm(`Delete ${selected.size} selected ${label}?`)) return;
    try {
      await Promise.all([...selected].map((id) => apiFn(id)));
      clear();
      onDeleted?.();
    } catch (e) {
      window.alert('Some records failed to delete');
    }
  };
  return { selected, toggle, toggleAll, clear, bulkDelete };
};

const SelectCell = ({ checked, indeterminate, onChange }) => (
  <TableCell padding="checkbox">
    <Checkbox checked={checked} indeterminate={indeterminate} onChange={onChange} size="small" />
  </TableCell>
);

// ---------------- Deliveries ----------------
export const AdminDeliveries = () => {
  const { showToast, ToastComponent } = useToast();
  const [deliveries, setDeliveries] = useState([]);
  const [readyOrders, setReadyOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editDelivery, setEditDelivery] = useState(null);
  const [form, setForm] = useState({});
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ order_id: '', courier_name: '', delivery_method: 'standard', delivery_fee: '', tracking_number: '' });
  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(deliveries, () => fetchData());

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await deliveryAPI.getAll(params);
      setDeliveries(res.data.deliveries || []);
      setReadyOrders(res.data.ready_orders || []);
    } catch (e) {
      showToast('Failed to load deliveries', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [statusFilter]);

  const handleUpdate = async () => {
    try {
      await deliveryAPI.update(editDelivery.id, form);
      showToast('Delivery updated', 'success');
      setEditDelivery(null);
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleCreate = async () => {
    try {
      await deliveryAPI.create({ ...createForm, delivery_fee: createForm.delivery_fee || undefined });
      showToast('Delivery created', 'success');
      setShowCreate(false);
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.message || 'Create failed', 'error');
    }
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <PageHeader title="Delivery Management" subtitle="Create deliveries, assign couriers, track shipments and record proof of delivery" />
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search tracking / order / customer" />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'].map((s) => (
              <MenuItem key={s} value={s}>{s.replace(/_/g, ' ')}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button variant="contained" onClick={() => { setSearch(''); fetchData(); }}>Search</Button>
        <Button variant="outlined" onClick={() => { setCreateForm({ order_id: '', courier_name: '', delivery_method: 'standard', delivery_fee: '', tracking_number: '' }); setShowCreate(true); }}>New Delivery</Button>
        {selected.size > 0 && <Button variant="contained" color="error" onClick={() => bulkDelete(deliveryAPI.delete, 'deliveries')}>Delete Selected ({selected.size})</Button>}
      </Box>

      {/* Orders ready for delivery */}
      {readyOrders.length > 0 && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>Orders Ready for Delivery</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Order #</TableCell><TableCell>Customer</TableCell><TableCell>Address</TableCell>
                  <TableCell>Order Status</TableCell><TableCell>Total</TableCell><TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {readyOrders.map((o) => (
                  <TableRow key={o.id} hover>
                    <TableCell>{o.order_number}</TableCell>
                    <TableCell>{o.user?.name}</TableCell>
                    <TableCell>{o.shippingAddress ? `${o.shippingAddress.district}, ${o.shippingAddress.sector}` : '-'}</TableCell>
                    <TableCell><Chip size="small" label={o.status} color={statusColor(o.status)} /></TableCell>
                    <TableCell>${parseFloat(o.total_amount).toFixed(2)}</TableCell>
                    <TableCell>
                      <Button size="small" variant="contained" onClick={() => {
                        setCreateForm({ order_id: o.id, courier_name: '', delivery_method: 'standard', delivery_fee: o.delivery_fee || '', tracking_number: '' });
                        setShowCreate(true);
                      }}>Create Delivery</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <SelectCell checked={deliveries.length > 0 && selected.size === deliveries.length} indeterminate={selected.size > 0 && selected.size < deliveries.length} onChange={toggleAll} />
                <TableCell>Order #</TableCell><TableCell>Customer</TableCell><TableCell>Address</TableCell>
                <TableCell>Courier</TableCell><TableCell>Method</TableCell><TableCell>Tracking #</TableCell>
                <TableCell>Status</TableCell><TableCell>Delivery Date</TableCell><TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deliveries.map((d) => (
                <TableRow key={d.id} hover>
                  <SelectCell checked={selected.has(d.id)} onChange={() => toggle(d.id)} />
                  <TableCell>{d.order?.order_number}</TableCell>
                  <TableCell>{d.order?.user?.name}</TableCell>
                  <TableCell>{d.order?.shippingAddress ? `${d.order.shippingAddress.district}, ${d.order.shippingAddress.sector}` : '-'}</TableCell>
                  <TableCell>{d.courier_name || '-'}</TableCell>
                  <TableCell>{d.delivery_method}</TableCell>
                  <TableCell>{d.tracking_number || '-'}</TableCell>
                  <TableCell><Chip size="small" label={d.status?.replace(/_/g, ' ')} color={statusColor(d.status)} /></TableCell>
                  <TableCell>{d.delivery_date || '-'}</TableCell>
                  <TableCell>
                    <Button size="small" onClick={() => { setEditDelivery(d); setForm({ courier_name: d.courier_name, delivery_method: d.delivery_method, delivery_fee: d.delivery_fee, tracking_number: d.tracking_number, status: d.status, delivery_date: d.delivery_date, proof_of_delivery: d.proof_of_delivery, notes: d.notes }); }}>Update</Button>
                    <Button size="small" color="error" onClick={async () => {
                      if (!window.confirm(`Delete delivery for ${d.order?.order_number}?`)) return;
                      try { await deliveryAPI.delete(d.id); showToast('Delivery deleted', 'success'); fetchData(); }
                      catch (e) { showToast('Delete failed', 'error'); }
                    }}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
              {deliveries.length === 0 && <TableRow><TableCell colSpan={9} align="center">No deliveries found</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Edit dialog */}
      <Dialog open={!!editDelivery} onClose={() => setEditDelivery(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Delivery — {editDelivery?.order?.order_number}</DialogTitle>
        <DialogContent>
          {editDelivery?.order?.shippingAddress && (
            <Paper variant="outlined" sx={{ p: 1.5, mb: 2, bgcolor: 'action.hover' }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary">CUSTOMER DELIVERY INFO</Typography>
              <Typography variant="body2"><strong>Recipient:</strong> {editDelivery.order.shippingAddress.recipient_name}</Typography>
              <Typography variant="body2"><strong>Phone:</strong> {editDelivery.order.shippingAddress.phone}</Typography>
              <Typography variant="body2"><strong>Address:</strong> {editDelivery.order.shippingAddress.address}</Typography>
              <Typography variant="body2"><strong>Location:</strong> {editDelivery.order.shippingAddress.sector}, {editDelivery.order.shippingAddress.district}</Typography>
            </Paper>
          )}
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            {[['courier_name', 'Courier Name'], ['tracking_number', 'Tracking Number'], ['delivery_date', 'Delivery Date'], ['proof_of_delivery', 'Proof of Delivery']].map(([k, l]) => (
              <Grid item xs={6} key={k}>
                <TextField fullWidth size="small" label={l} type={k === 'delivery_date' ? 'date' : 'text'} value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} InputLabelProps={k === 'delivery_date' ? { shrink: true } : {}} />
              </Grid>
            ))}
            <Grid item xs={6}>
              <FormControl fullWidth size="small"><InputLabel>Method</InputLabel>
                <Select value={form.delivery_method || 'standard'} label="Method" onChange={(e) => setForm({ ...form, delivery_method: e.target.value })}>
                  {['standard', 'express', 'same_day'].map((m) => <MenuItem key={m} value={m}>{m.replace('_', ' ')}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth size="small"><InputLabel>Status</InputLabel>
                <Select value={form.status || 'pending'} label="Status" onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed'].map((s) => <MenuItem key={s} value={s}>{s.replace(/_/g, ' ')}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField fullWidth size="small" label="Delivery Fee" type="number" value={form.delivery_fee || ''} onChange={(e) => setForm({ ...form, delivery_fee: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Notes" multiline rows={2} value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDelivery(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Create dialog */}
      <Dialog open={showCreate} onClose={() => setShowCreate(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Delivery</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth size="small"><InputLabel>Order</InputLabel>
                <Select value={createForm.order_id} label="Order" onChange={(e) => setCreateForm({ ...createForm, order_id: e.target.value })}>
                  {readyOrders.map((o) => <MenuItem key={o.id} value={o.id}>{o.order_number} — {o.user?.name} (${o.total_amount})</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            {(() => {
              const sel = readyOrders.find((o) => o.id === createForm.order_id);
              const addr = sel?.shippingAddress;
              if (!sel) return null;
              return (
                <Grid item xs={12}>
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'action.hover' }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary">CUSTOMER DELIVERY INFO (from checkout)</Typography>
                    <Typography variant="body2"><strong>Recipient:</strong> {addr?.recipient_name || sel.user?.name}</Typography>
                    <Typography variant="body2"><strong>Phone:</strong> {addr?.phone || sel.user?.phone}</Typography>
                    <Typography variant="body2"><strong>Address:</strong> {addr?.address || '-'}</Typography>
                    <Typography variant="body2"><strong>Location:</strong> {addr ? `${addr.sector}, ${addr.district}` : '-'}</Typography>
                  </Paper>
                </Grid>
              );
            })()}
            {[['courier_name', 'Courier Name'], ['tracking_number', 'Tracking Number'], ['delivery_fee', 'Delivery Fee']].map(([k, l]) => (
              <Grid item xs={6} key={k}>
                <TextField fullWidth size="small" label={l} type={k === 'delivery_fee' ? 'number' : 'text'} value={createForm[k]} onChange={(e) => setCreateForm({ ...createForm, [k]: e.target.value })} />
              </Grid>
            ))}
            <Grid item xs={12}>
              <FormControl fullWidth size="small"><InputLabel>Delivery Method</InputLabel>
                <Select value={createForm.delivery_method} label="Delivery Method" onChange={(e) => setCreateForm({ ...createForm, delivery_method: e.target.value })}>
                  {['standard', 'express', 'same_day'].map((m) => <MenuItem key={m} value={m}>{m.replace('_', ' ')}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreate(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={!createForm.order_id}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ---------------- Payments ----------------
export const AdminPayments = () => {
  const { showToast, ToastComponent } = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundForm, setRefundForm] = useState({ amount: '', reason: '' });
  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(payments, () => fetchData());

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      if (methodFilter) params.method = methodFilter;
      const res = await paymentAPI.getAllAdmin(params);
      setPayments(res.data);
    } catch (e) {
      showToast('Failed to load payments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [statusFilter, methodFilter]);

  const handleRefund = async () => {
    try {
      await refundAPI.create({ payment_id: refundTarget.id, amount: parseFloat(refundForm.amount), reason: refundForm.reason });
      showToast('Refund request created', 'success');
      setRefundTarget(null);
      setRefundForm({ amount: '', reason: '' });
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.message || 'Refund failed', 'error');
    }
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <PageHeader title="Payments Management" subtitle="Monitor and verify all customer payment transactions" />
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search reference / order #" />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {['successful', 'pending', 'failed', 'refunded'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Method</InputLabel>
          <Select value={methodFilter} label="Method" onChange={(e) => setMethodFilter(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {['mtn_momo', 'airtel_money', 'card', 'mobile_money', 'wallet'].map((m) => <MenuItem key={m} value={m}>{m.replace(/_/g, ' ')}</MenuItem>)}
          </Select>
        </FormControl>
        <Button variant="contained" onClick={fetchData}>Search</Button>
        {selected.size > 0 && <Button variant="contained" color="error" onClick={() => bulkDelete(paymentAPI.deleteAdmin, 'payments')}>Delete Selected ({selected.size})</Button>}
      </Box>
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <SelectCell checked={payments.length > 0 && selected.size === payments.length} indeterminate={selected.size > 0 && selected.size < payments.length} onChange={toggleAll} />
                <TableCell>Payment Ref</TableCell><TableCell>Order #</TableCell><TableCell>Customer</TableCell>
                <TableCell>Amount</TableCell><TableCell>Method</TableCell><TableCell>Status</TableCell>
                <TableCell>Paid At</TableCell><TableCell>Refunded</TableCell><TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {payments.map((p) => {
                const refunded = (p.refunds || []).filter((r) => r.status === 'processed' || r.status === 'approved').reduce((s, r) => s + parseFloat(r.amount), 0);
                return (
                  <TableRow key={p.id} hover>
                    <SelectCell checked={selected.has(p.id)} onChange={() => toggle(p.id)} />
                    <TableCell>{p.payment_reference}</TableCell>
                    <TableCell>{p.order?.order_number}</TableCell>
                    <TableCell>{p.order?.user?.name}</TableCell>
                    <TableCell>${parseFloat(p.amount).toFixed(2)}</TableCell>
                    <TableCell>{p.method?.replace('_', ' ')}</TableCell>
                    <TableCell><Chip size="small" label={p.status} color={statusColor(p.status)} /></TableCell>
                    <TableCell>{p.paid_at ? new Date(p.paid_at).toLocaleString() : '-'}</TableCell>
                    <TableCell>{refunded > 0 ? `$${refunded.toFixed(2)}` : '-'}</TableCell>
                    <TableCell>
                      {p.status === 'successful' && refunded < parseFloat(p.amount) && (
                        <Button size="small" color="warning" onClick={() => { setRefundTarget(p); setRefundForm({ amount: p.amount, reason: '' }); }}>Refund</Button>
                      )}
                      <Button size="small" color="error" onClick={async () => {
                        if (!window.confirm(`Delete payment ${p.payment_reference}?`)) return;
                        try { await paymentAPI.deleteAdmin(p.id); showToast('Payment deleted', 'success'); fetchData(); }
                        catch (e) { showToast('Delete failed', 'error'); }
                      }}>Delete</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {payments.length === 0 && <TableRow><TableCell colSpan={9} align="center">No payments found</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog open={!!refundTarget} onClose={() => setRefundTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Issue Refund — {refundTarget?.payment_reference}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label={`Amount (max $${refundTarget?.amount})`} type="number" value={refundForm.amount} onChange={(e) => setRefundForm({ ...refundForm, amount: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth size="small" label="Reason" multiline rows={2} value={refundForm.reason} onChange={(e) => setRefundForm({ ...refundForm, reason: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRefundTarget(null)}>Cancel</Button>
          <Button variant="contained" color="warning" onClick={handleRefund} disabled={!refundForm.amount || !refundForm.reason}>Submit Refund</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ---------------- Refunds ----------------
export const AdminRefunds = () => {
  const { showToast, ToastComponent } = useToast();
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const { selected, toggle, toggleAll, bulkDelete } = useBulkSelect(refunds, () => fetchData());

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await refundAPI.getAll(statusFilter ? { status: statusFilter } : {});
      setRefunds(res.data);
    } catch (e) {
      showToast('Failed to load refunds', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await refundAPI.update(id, { status });
      showToast(`Refund ${status}`, 'success');
      fetchData();
    } catch (e) {
      showToast(e.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <PageHeader title="Refunds Management" subtitle="Review and process customer refund requests" />
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {['pending', 'approved', 'rejected', 'processed'].map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </Select>
        </FormControl>
        {selected.size > 0 && <Button variant="contained" color="error" onClick={() => bulkDelete(refundAPI.delete, 'refunds')}>Delete Selected ({selected.size})</Button>}
      </Box>
      {loading ? <CircularProgress /> : (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <SelectCell checked={refunds.length > 0 && selected.size === refunds.length} indeterminate={selected.size > 0 && selected.size < refunds.length} onChange={toggleAll} />
                <TableCell>#</TableCell><TableCell>Order #</TableCell><TableCell>Customer</TableCell>
                <TableCell>Amount</TableCell><TableCell>Reason</TableCell><TableCell>Status</TableCell>
                <TableCell>Date</TableCell><TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {refunds.map((r) => (
                <TableRow key={r.id} hover>
                  <SelectCell checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                  <TableCell>{r.id}</TableCell>
                  <TableCell>{r.order?.order_number || r.payment?.order?.order_number}</TableCell>
                  <TableCell>{r.order?.user?.name || r.payment?.order?.user?.name}</TableCell>
                  <TableCell>${parseFloat(r.amount).toFixed(2)}</TableCell>
                  <TableCell>{r.reason}</TableCell>
                  <TableCell><Chip size="small" label={r.status} color={statusColor(r.status)} /></TableCell>
                  <TableCell>{new Date(r.created_at).toLocaleDateString()}</TableCell>
                  <TableCell>
                    {r.status === 'pending' && (
                      <>
                        <Button size="small" color="success" onClick={() => updateStatus(r.id, 'approved')}>Approve</Button>
                        <Button size="small" color="error" onClick={() => updateStatus(r.id, 'rejected')}>Reject</Button>
                      </>
                    )}
                    {r.status === 'approved' && (
                      <Button size="small" color="primary" onClick={() => updateStatus(r.id, 'processed')}>Process</Button>
                    )}
                    <Button size="small" color="error" onClick={async () => {
                      if (!window.confirm('Delete this refund record?')) return;
                      try { await refundAPI.delete(r.id); showToast('Refund deleted', 'success'); fetchData(); }
                      catch (e) { showToast('Delete failed', 'error'); }
                    }}>Delete</Button>
                  </TableCell>
                </TableRow>
              ))}
              {refunds.length === 0 && <TableRow><TableCell colSpan={8} align="center">No refunds found</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
