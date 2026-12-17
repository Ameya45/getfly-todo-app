import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../utils/date';

export function TaskFormModal({ initialTask, onClose, onSave }) {
  const isEdit = Boolean(initialTask);

  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [priority, setPriority] = useState(initialTask?.priority || 'medium');
  const [dueDateLocal, setDueDateLocal] = useState(toDateTimeLocalValue(initialTask?.dueDate));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setTitle(initialTask?.title || '');
    setDescription(initialTask?.description || '');
    setPriority(initialTask?.priority || 'medium');
    setDueDateLocal(toDateTimeLocalValue(initialTask?.dueDate));
    setError('');
  }, [initialTask]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: fromDateTimeLocalValue(dueDateLocal),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-form-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="task-form-title" className="modal-title">
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field">
            <label htmlFor="task-title">Title *</label>
            <input
              id="task-title"
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Prepare sprint demo"
              maxLength={150}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes or checklist details..."
              maxLength={2000}
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="task-due">Due date &amp; time (local)</label>
              <input
                id="task-due"
                type="datetime-local"
                className="input"
                value={dueDateLocal}
                onChange={(e) => setDueDateLocal(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            {dueDateLocal && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDueDateLocal('')}
                disabled={submitting}
              >
                Clear date
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spinner" />}
              <span>{submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Create task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
