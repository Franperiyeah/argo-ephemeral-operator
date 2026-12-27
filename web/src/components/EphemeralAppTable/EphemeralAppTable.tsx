import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNowStrict } from 'date-fns';
import type { EphemeralApplication as App } from '../../api/types';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import { UpdateAppModal } from '../CreateAppModal/UpdateAppModal';
export const time = (v?: string) =>
  v && Number.isFinite(Date.parse(v))
    ? formatDistanceToNowStrict(new Date(v), { addSuffix: true })
    : '—';
export function EphemeralAppTable({ environments }: { environments: App[] }) {
  const [search, q] = useState(''),
    [phase, setPhase] = useState(''),
    [order, sort] = useState(0);
  const [action, edit] = useState<{ app: App; remove: boolean }>();
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick((x) => x + 1), 30000);
    return () => clearInterval(id);
  }, []);
  const results = environments.filter(
    ({ metadata: m, spec: s, status: t }) =>
      (!phase || phase === t?.phase) &&
      [m.name, m.namespace, s.repoURL, s.targetRevision, t?.namespace]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (order)
    results.sort(
      (a, b) => order * (Date.parse(a.spec.expirationDate) - Date.parse(b.spec.expirationDate)),
    );
  return (
    <section className="cat-panel records">
      <div className="cat-toolbar">
        <input
          className="cat-control"
          type="search"
          aria-label="Search environments"
          placeholder="Search name, namespace or repository…"
          value={search}
          onChange={(e) => q(e.target.value)}
        />
        <select
          className="cat-control"
          aria-label="Status"
          value={phase}
          onChange={(e) => setPhase(e.target.value)}
        >
          <option value="">All statuses</option>
          {['Pending', 'Creating', 'Active', 'Expiring', 'Failed'].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <small role="status">
          {results.length} of {environments.length} environments
        </small>
      </div>
      {!results.length ? (
        <p className="cat-empty">
          {environments.length
            ? 'No matches. Change your filters.'
            : 'Create your first environment to get started.'}
        </p>
      ) : (
        <div className="cat-table-scroll" tabIndex={0} role="region" aria-label="Environment list">
          <table className="cat-table cat-table-hover">
            <thead>
              <tr>
                <th>Environment</th>
                <th>Status</th>
                <th>Namespace</th>
                <th>Repository / Revision</th>
                <th aria-sort={order === 1 ? 'ascending' : order === -1 ? 'descending' : 'none'}>
                  <button onClick={() => sort(order === 1 ? -1 : 1)}>
                    Expires {order === 1 ? '↑' : order === -1 ? '↓' : '↕'}
                  </button>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {results.map((app) => {
                const {
                  metadata: { name, namespace = 'default', creationTimestamp },
                  status: t,
                  spec: s,
                } = app;
                return (
                  <tr key={namespace + '/' + name}>
                    <th scope="row">
                      <Link
                        to={
                          '/environments/' +
                          encodeURIComponent(name) +
                          '?namespace=' +
                          encodeURIComponent(namespace)
                        }
                      >
                        {name}
                      </Link>
                      <small title={creationTimestamp}>
                        {namespace} · created {time(creationTimestamp)}
                      </small>
                    </th>
                    <td>
                      <StatusBadge phase={t?.phase} />
                    </td>
                    <td>
                      <code>{t?.namespace || '—'}</code>
                    </td>
                    <td>
                      <span title={s.repoURL}>
                        {s.repoURL.replace(/^https?:\/\//, '').replace(/\.git$/, '')}
                      </span>
                      <small>⑂ {s.targetRevision}</small>
                    </td>
                    <td
                      title={s.expirationDate}
                      className={t?.phase === 'Expiring' ? 'urgent' : ''}
                    >
                      {time(s.expirationDate)}
                    </td>
                    <td>
                      <div className="actions">
                        {[false, true].map((remove) => {
                          const title =
                            (remove ? 'Delete ' : 'Change expiration for ') +
                            namespace +
                            '/' +
                            name;
                          return (
                            <button
                              key={title}
                              title={title}
                              aria-label={title}
                              onClick={() => edit({ app, remove })}
                            >
                              <svg
                                aria-hidden="true"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path
                                  d={
                                    remove
                                      ? 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'
                                      : 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2'
                                  }
                                />
                              </svg>
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {action && <UpdateAppModal {...action} onClose={() => edit(undefined)} />}
    </section>
  );
}
