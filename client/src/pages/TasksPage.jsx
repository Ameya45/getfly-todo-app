import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardList,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { tasksApi } from '../api/client';
import { ConfirmModal } from '../components/ConfirmModal';
import { ProgressSummary } from '../components/ProgressSummary';
import { TaskDetailModal } from '../components/TaskDetailModal';
import { TaskFormModal } from '../components/TaskFormModal';
import { formatLocalDateTime, isTaskDueToday, isTaskOverdue } from '../utils/date';

const VIEW_TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'upcoming', label: 'Upcoming' },
];

export function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [view, setView] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchSummaryTasks = useCallback(async () => {
    try {
      const res = await tasksApi.list();
      setAllTasks(res.tasks);
    } catch {
      // Summary silently falls back if main fetch already reports the error
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await tasksApi.list({
        view,
        priority: priorityFilter,
        search: debouncedSearch,
      });
      setTasks(res.tasks);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [view, priorityFilter, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchSummaryTasks();
  }, [fetchSummaryTasks]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'n' && e.key !== 'N') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (formOpen || viewingTask || deletingTask) return;

      const target = e.target;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      e.preventDefault();
      setEditingTask(null);
      setFormOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [formOpen, viewingTask, deletingTask]);

  const refreshAll = async () => {
    await Promise.all([fetchTasks(), fetchSummaryTasks()]);
  };

  const stats = useMemo(() => {
    const now = new Date();
    let completed = 0;
    let pending = 0;
    let overdue = 0;
    let upcoming = 0;

    for (const task of allTasks) {
      if (task.completed) {
        completed += 1;
      } else {
        pending += 1;
        if (task.dueDate) {
          if (new Date(task.dueDate) < now) {
            overdue += 1;
          } else {
            upcoming += 1;
          }
        }
      }
    }

    return {
      total: allTasks.length,
      completed,
      pending,
      overdue,
      upcoming,
    };
  }, [allTasks]);

  const handleSaveTask = async (payload) => {
    setActionError('');
    if (editingTask) {
      await tasksApi.update(editingTask.id, payload);
    } else {
      await tasksApi.create(payload);
    }
    await refreshAll();
  };

  const handleToggleComplete = async (task) => {
    setActionError('');
    setTogglingId(task.id);
    try {
      if (task.completed) {
        await tasksApi.reopen(task.id);
      } else {
        await tasksApi.complete(task.id);
      }
      await refreshAll();
    } catch (err) {
      setActionError(err.message || 'Could not update task status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setActionError('');
    try {
      await tasksApi.remove(deletingTask.id);
      setDeletingTask(null);
      await refreshAll();
    } catch (err) {
      setActionError(err.message || 'Failed to delete task');
      setDeletingTask(null);
    }
  };

  const hasFilters = view !== 'all' || priorityFilter !== 'all' || debouncedSearch.trim() !== '';

  return (
    <main className="container">
      <div className="page-header">
        <h1 className="page-title">My Tasks</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
          title="New task (Shortcut: N)"
        >
          <Plus size={16} />
          <span>New Task</span>
          <kbd className="kbd" aria-hidden="true">N</kbd>
        </button>
      </div>

      <ProgressSummary stats={stats} />

      <div className="tabs" role="tablist" aria-label="Task views">
        {VIEW_TABS.map((tab) => {
          const count =
            tab.id === 'all'
              ? stats.total
              : tab.id === 'pending'
                ? stats.pending
                : tab.id === 'completed'
                  ? stats.completed
                  : tab.id === 'overdue'
                    ? stats.overdue
                    : stats.upcoming;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={view === tab.id}
              className={`tab-btn ${view === tab.id ? 'active' : ''}`}
              onClick={() => setView(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="tab-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="search"
            className="input search-input"
            placeholder="Search by title or description..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search tasks"
          />
        </div>

        <select
          className="select priority-filter"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="all">All priorities</option>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>
      </div>

      {actionError && (
        <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
          <span>{actionError}</span>
          <button type="button" className="btn btn-ghost" onClick={() => setActionError('')}>
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="state-box">
          <Loader2 size={28} className="spinner" />
          <p>Loading your tasks...</p>
        </div>
      ) : error ? (
        <div className="state-box">
          <AlertCircle size={32} style={{ color: 'var(--danger)' }} />
          <h3>Could not load tasks</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-secondary" onClick={fetchTasks}>
            Retry
          </button>
        </div>
      ) : tasks.length === 0 ? (
        <div className="state-box">
          <ClipboardList size={34} />
          <h3>{hasFilters ? 'No matching tasks' : 'No tasks yet'}</h3>
          <p>
            {hasFilters
              ? 'Try clearing your search or switching task views.'
              : 'Create your first personal task to get started.'}
          </p>
          {hasFilters ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setView('all');
                setPriorityFilter('all');
                setSearchInput('');
              }}
            >
              Reset filters
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingTask(null);
                setFormOpen(true);
              }}
            >
              <Plus size={16} />
              <span>Create a task</span>
            </button>
          )}
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => {
            const overdue = isTaskOverdue(task);
            const dueToday = isTaskDueToday(task);
            const busy = togglingId === task.id;
            return (
              <article
                key={task.id}
                className={`task-card priority-${task.priority} ${task.completed ? 'completed' : ''} ${overdue ? 'overdue' : ''} ${dueToday ? 'due-today' : ''}`}
              >
                <div className="task-main">
                  <button
                    type="button"
                    className={`complete-toggle ${task.completed ? 'done' : ''}`}
                    onClick={() => handleToggleComplete(task)}
                    disabled={busy}
                    aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    title={task.completed ? 'Reopen task' : 'Mark as complete'}
                  >
                    {busy ? (
                      <Loader2 size={18} className="spinner" />
                    ) : task.completed ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <Circle size={18} />
                    )}
                  </button>

                  <div className="task-content">
                    <div className="task-title-row">
                      <h3 className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</h3>
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      {overdue && <span className="badge badge-overdue">Overdue</span>}
                      {dueToday && <span className="badge badge-today">Due today</span>}
                    </div>

                    {task.description && <p className="task-desc">{task.description}</p>}

                    <div className="task-meta">
                      <span className={`due-text ${overdue ? 'overdue' : ''} ${dueToday ? 'due-today' : ''}`}>
                        <Calendar size={13} />
                        <span>
                          {task.dueDate ? `Due ${formatLocalDateTime(task.dueDate)}` : 'No due date'}
                        </span>
                      </span>
                      {task.completed && task.completedAt && (
                        <span>Completed {formatLocalDateTime(task.completedAt)}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="task-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setViewingTask(task)}
                    title="View details"
                  >
                    <Eye size={15} />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditingTask(task);
                      setFormOpen(true);
                    }}
                    title="Edit task"
                  >
                    <Edit3 size={15} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-danger-text"
                    onClick={() => setDeletingTask(task)}
                    title="Delete task"
                  >
                    <Trash2 size={15} />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <TaskFormModal
          initialTask={editingTask}
          onClose={() => {
            setFormOpen(false);
            setEditingTask(null);
          }}
          onSave={handleSaveTask}
        />
      )}

      {viewingTask && (
        <TaskDetailModal
          taskId={viewingTask.id}
          initialTask={viewingTask}
          onClose={() => setViewingTask(null)}
          onEdit={(task) => {
            setEditingTask(task);
            setFormOpen(true);
          }}
          onDelete={(task) => setDeletingTask(task)}
          onToggleComplete={handleToggleComplete}
        />
      )}

      {deletingTask && (
        <ConfirmModal
          title="Delete Task"
          message={`Are you sure you want to delete "${deletingTask.title}"? This action cannot be undone.`}
          confirmLabel="Delete task"
          onCancel={() => setDeletingTask(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </main>
  );
}
