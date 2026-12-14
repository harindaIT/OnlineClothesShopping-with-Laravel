import React, { useState } from 'react';
import { TableCell, Checkbox } from '@mui/material';

export const useBulkSelect = (items, onDeleted, onError) => {
  const [selected, setSelected] = useState(new Set());
  const toggle = (id) =>
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  const toggleAll = () =>
    setSelected((prev) =>
      prev.size === items.length && items.length > 0 ? new Set() : new Set(items.map((i) => i.id))
    );
  const clear = () => setSelected(new Set());
  const bulkDelete = async (apiFn, label) => {
    if (selected.size === 0) return;
    if (!window.confirm(`Delete ${selected.size} selected ${label}?`)) return;
    try {
      await Promise.all([...selected].map((id) => apiFn(id)));
      clear();
      onDeleted?.();
    } catch (e) {
      onError?.(e);
    }
  };
  return { selected, toggle, toggleAll, clear, bulkDelete };
};

export const SelectCell = ({ checked, indeterminate, onChange }) => (
  <TableCell padding="checkbox">
    <Checkbox checked={checked} indeterminate={indeterminate} onChange={onChange} size="small" />
  </TableCell>
);

export const BulkDeleteButton = ({ count, onClick }) =>
  count > 0 ? (
    <span onClick={onClick} style={{ cursor: 'pointer' }} />
  ) : null;
