import type { MetricsResponse } from '../../api/types';
import { Icon, type SymbolName } from '../Icon';
const measures: [string, SymbolName, keyof MetricsResponse][] = [
  ['Total', 'layers', 'totalEnvironments'],
  ['Active', 'check', 'activeEnvironments'],
  ['Creating', 'refresh', 'creatingEnvironments'],
  ['Failed', 'error', 'failedEnvironments'],
];
export function MetricsCards({ metrics: m }: { metrics?: MetricsResponse }) {
  return (
    <section className="cat-stats" aria-label="Environment metrics">
      {measures.map(([label, icon, key]) => {
        const value = m?.[key] as number | undefined;
        const share = m?.totalEnvironments
          ? Math.round((100 * (value || 0)) / m.totalEnvironments)
          : 0;
        return (
          <div key={label} className={'cat-stat ' + label}>
            <span className="metric-name">
              <Icon name={icon} />
              {label}
            </span>
            <div className="metric-data">
              <b className="cat-stat-value">{value ?? '—'}</b>
              {m && label !== 'Total' && <small>{share}%</small>}
            </div>
            <div className="ticks" aria-hidden="true">
              {Array.from({ length: 28 }, (_, i) => (
                <i key={i} className={i < Math.round(share * 0.28) ? 'lit' : ''} />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
