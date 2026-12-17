import { useState } from 'react';
import { Loader2, X } from 'lucide-react';

export function ConfirmModal({ title, message, confirmLabel = 'Confirm', onCancel, onConfirm }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-card" style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <h2 id="confirm-title" className="modal-title">
            {title}
          </h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onCancel} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <p style={{ margin: 0, color: 'var(--text-muted)' }}>{message}</p>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={loading}>
            {loading && <Loader2 size={16} className="spinner" />}
            <span>{loading ? 'Deleting...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
