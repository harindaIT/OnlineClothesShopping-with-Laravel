import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Paper, Tabs, Tab, TextField, Button,
  Grid, CircularProgress, Alert, FormControlLabel, Switch,
} from '@mui/material';
import { settingAPI } from '../../services/api';
import { useToast } from '../../utils/toast';

const GROUPS = {
  general: { label: 'General', fields: [
    { key: 'site_name', label: 'Website Name' },
    { key: 'contact_email', label: 'Contact Email' },
    { key: 'contact_phone', label: 'Contact Phone' },
    { key: 'description', label: 'Store Description', multiline: true },
  ]},
  store: { label: 'Store', fields: [
    { key: 'currency', label: 'Currency' },
    { key: 'delivery_fee', label: 'Default Delivery Fee ($)' },
    { key: 'free_delivery_threshold', label: 'Free Delivery Above ($)' },
    { key: 'low_stock_threshold', label: 'Low Stock Threshold' },
  ]},
  payment: { label: 'Payment', fields: [
    { key: 'mtn_momo_enabled', label: 'MTN Mobile Money', toggle: true },
    { key: 'airtel_money_enabled', label: 'Airtel Money', toggle: true },
    { key: 'card_enabled', label: 'Card Payments', toggle: true },
  ]},
  order: { label: 'Orders', fields: [
    { key: 'auto_confirm_orders', label: 'Auto-confirm paid orders', toggle: true },
    { key: 'allow_order_cancellation', label: 'Allow customer cancellation', toggle: true },
    { key: 'cancellation_window_hours', label: 'Cancellation Window (hours)' },
  ]},
  security: { label: 'Security', fields: [
    { key: 'max_login_attempts', label: 'Max Login Attempts' },
    { key: 'password_min_length', label: 'Min Password Length' },
    { key: 'session_timeout', label: 'Session Timeout (minutes)' },
  ]},
};

export const AdminSettings = () => {
  const { showToast, ToastComponent } = useToast();
  const [tab, setTab] = useState(0);
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const groupKeys = Object.keys(GROUPS);
  const currentGroup = groupKeys[tab];
  const current = data[currentGroup] || {};

  useEffect(() => {
    (async () => {
      try {
        const res = await settingAPI.getAll();
        setData(res.data);
      } catch (e) {
        showToast('Failed to load settings', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const setField = (key, value) =>
    setData((d) => ({ ...d, [currentGroup]: { ...(d[currentGroup] || {}), [key]: value } }));

  const save = async () => {
    setSaving(true);
    try {
      await settingAPI.update(currentGroup, current);
      showToast(`${GROUPS[currentGroup].label} settings saved`, 'success');
    } catch (e) {
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>;

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <ToastComponent />
      <Typography variant="h4" fontWeight={800} sx={{ mb: 1 }}>System Settings</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Configure how the store operates — general info, payments, orders and security
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          {groupKeys.map((g) => <Tab key={g} label={GROUPS[g].label} />)}
        </Tabs>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={2}>
          {GROUPS[currentGroup].fields.map((f) => (
            <Grid item xs={12} sm={f.multiline ? 12 : 6} key={f.key}>
              {f.toggle ? (
                <FormControlLabel
                  control={<Switch checked={current[f.key] === '1' || current[f.key] === true || current[f.key] === 'true'} onChange={(e) => setField(f.key, e.target.checked ? '1' : '0')} />}
                  label={f.label}
                />
              ) : (
                <TextField
                  fullWidth
                  size="small"
                  label={f.label}
                  multiline={f.multiline}
                  rows={f.multiline ? 3 : 1}
                  value={current[f.key] || ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                />
              )}
            </Grid>
          ))}
        </Grid>
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" onClick={save} disabled={saving}>
            {saving ? 'Saving...' : `Save ${GROUPS[currentGroup].label} Settings`}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};
