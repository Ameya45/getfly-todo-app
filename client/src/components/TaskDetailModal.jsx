import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Edit3, Loader2, RotateCcw, Trash2, X } from 'lucide-react';
import { tasksApi } from '../api/client';
import { formatLocalDateTime, isTaskDueToday, isTaskOverdue } from '../utils/date';

export function TaskDetailModal({ taskId, initialTask, onClose, onEdit, onDelete, onToggleComplete }) {
  const [task, setTask] = useState(initialTask);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    tasksApi
      .get(taskId)
      .then((res) => {
        if (active) setTask(res.task);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load task details');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [taskId]);

  const overdue = isTaskOverdue(task);
  const dueToday = isTaskDueToday(task);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-detail-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="task-detail-title" className="modal-title">
            Task Details
          </h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close details">
            <X size={18} />
          </button>
        </div>

        {loading && !task && (
          <div className="state-box">
            <Loader2 size={24} className="spinner" />
            <p>Loading task...</p>
          </div>
        )}

        {error && <div className="alert alert-error">{error}</div>}

        {task && (
          <div>
            <div className="task-title-row" style={{ marginBottom: '0.5rem' }}>
              <h3 className={`task-title ${task.completed ? 'done' : ''}`} style={{ fontSize: '1.2rem' }}>
                {task.title}
              </h3>
              <span className={`badge badge-${task.priority}`}>{task.priority}</span>
              {task.completed && <span className="badge badge-done">Completed</span>}
              {overdue && <span className="badge badge-overdue">Overdue</span>}
              {dueToday && <span className="badge badge-today">Due today</span>}
            </div>

            <p style={{ margin: '0.5rem 0 1rem', whiteSpace: 'pre-wrap', color: task.description ? 'var(--text)' : 'var(--text-muted)' }}>
              {task.description || 'No description provided.'}
            </p>

            <div className="detail-grid">
              <div>
                <strong>Due (local):</strong>{' '}
                <span className={overdue ? 'due-text overdue' : ''}>
                  <Calendar size={14} style={{ verticalAlign: 'text-bottom' }} />{' '}
                  {formatLocalDateTime(task.dueDate)}
                </span>
              </div>
              <div>
                <strong>Created:</strong> {formatLocalDateTime(task.createdAt)}
              </div>
              <div>
                <strong>Last updated:</strong> {formatLocalDateTime(task.updatedAt)}
              </div>
              {task.completedAt && (
                <div>
                  <strong>Completed at:</strong> {formatLocalDateTime(task.completedAt)}
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={async () => {
                  await onToggleComplete(task);
                  onClose();
                }}
              >
                {task.completed ? <RotateCcw size={16} /> : <CheckCircle2 size={16} />}
                <span>{task.completed ? 'Reopen' : 'Complete'}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onClose();
                  onEdit(task);
                }}
              >
                <Edit3 size={16} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  onClose();
                  onDelete(task);
                }}
              >
                <Trash2 size={16} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
