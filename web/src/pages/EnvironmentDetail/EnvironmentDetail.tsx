import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useEphemeralApp } from '../../hooks/useEphemeralApps';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
export function EnvironmentDetail() {
  const { name } = useParams(),
    [params] = useSearchParams();
  const { data: a, isLoading } = useEphemeralApp(name!, params.get('namespace') || 'default');
  return (
    <>
      <Link to="/environments">← Environments</Link>
      <h1>{name}</h1>
      {a ? (
        <article className="cat-panel">
          <StatusBadge phase={a.status?.phase} />
          <dl>
            {Object.entries({
              'Resource namespace': a.metadata.namespace || 'default',
              'Deployment namespace': a.status?.namespace,
              Repository: a.spec.repoURL,
              Path: a.spec.path,
              Revision: a.spec.targetRevision,
              Expires: new Date(a.spec.expirationDate).toLocaleString(),
              'Argo CD application': a.status?.argoApplicationName,
              'Last sync': a.status?.lastSyncTime,
              Message: a.status?.message,
            }).map(([label, v]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{v || '—'}</dd>
              </div>
            ))}
          </dl>
        </article>
      ) : (
        <p role="status">{isLoading ? 'Loading…' : 'Environment unavailable.'}</p>
      )}
    </>
  );
}
