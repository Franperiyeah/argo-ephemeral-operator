import type { MetricsResponse } from '../../api/types';
export function MetricsCards({ metrics: m }: { metrics?: MetricsResponse }) {
  return (
    <section className="cat-stats" aria-label="Environment metrics">
      {['Total', 'Active', 'Creating', 'Failed'].map((name, i) => {
        const n =
          m &&
          [m.totalEnvironments, m.activeEnvironments, m.creatingEnvironments, m.failedEnvironments][
            i
          ];
        return (
          <div key={name} className={'cat-stat ' + name}>
            <span className="cat-status">{name}</span>
            <b className="cat-stat-value">{n ?? '—'}</b>
            <progress
              aria-label={name + ' of total'}
              className="cat-progress"
              max={m?.totalEnvironments || 1}
              value={n ?? 0}
            />
          </div>
        );
      })}
    </section>
  );
}
