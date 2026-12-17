export function ProgressSummary({ stats }) {
  const { total, completed, pending, overdue } = stats;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <section className="card summary-card" aria-label="Progress summary">
      <div className="summary-top">
        <h2 className="summary-title">Progress Summary</h2>
        <span className="summary-percent">
          {completed} of {total} completed ({percent}%)
        </span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-label">Total</div>
          <div className="stat-value">{total}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Pending</div>
          <div className="stat-value">{pending}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {completed}
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Overdue</div>
          <div className="stat-value" style={{ color: overdue > 0 ? 'var(--danger)' : 'inherit' }}>
            {overdue}
          </div>
        </div>
      </div>
    </section>
  );
}
