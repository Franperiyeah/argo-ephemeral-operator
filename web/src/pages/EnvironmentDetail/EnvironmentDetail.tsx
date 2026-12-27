import { describeError } from '../../api/client';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useEphemeralApp } from '../../hooks/useEphemeralApps';
import { StatusBadge } from '../../components/StatusBadge/StatusBadge';
import { Countdown, Loading } from '../../components/Feedback';
function local(value?: string) {
  return value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString() : undefined;
}
export function EnvironmentDetail() {
  const { name } = useParams(),
    [params] = useSearchParams();
  const {
    data: a,
    isLoading,
    isError,
    error,
    refetch,
  } = useEphemeralApp(name!, params.get('namespace') || 'default');
  const auto = a?.spec.syncPolicy?.automated;
  return (
    <>
      <Link to="/environments">← Environments</Link>
      <div className="cat-page-header">
        <h1>{name}</h1>
        {a && <StatusBadge phase={a.status?.phase} />}
      </div>
      {isLoading && <Loading />}
      {isError && (
        <div role="alert">
          {a ? 'Refresh failed. Showing previous results.' : describeError(error)}{' '}
          <button className="btn btn-secondary" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {a && (
        <>
          {a.status?.message && <p className="cat-panel">{a.status.message}</p>}
          <div className="inspect">
            {Object.entries({
              Deployment: {
                'Resource namespace': a.metadata.namespace || 'default',
                'Deployment namespace': a.status?.namespace,
                'Argo CD application': a.status?.argoApplicationName,
                Repository: a.spec.repoURL,
                Path: a.spec.path,
                Revision: a.spec.targetRevision || 'HEAD',
              },
              Lifecycle: {
                'Time remaining': <Countdown date={a.spec.expirationDate} />,
                Created: local(a.metadata.creationTimestamp),
                Expires: local(a.spec.expirationDate),
                'Last sync': local(a.status?.lastSyncTime),
                Sync: auto ? 'Automatic' : 'Manual',
                Prune: auto?.prune ? 'Enabled' : 'Disabled',
                'Self-heal': auto?.selfHeal ? 'Enabled' : 'Disabled',
              },
              Configuration: {
                'Requested secrets': a.spec.secrets?.length ?? 0,
                'Requested ConfigMaps': a.spec.configMaps?.length ?? 0,
                'Copied secrets': a.status?.copiedSecrets?.length ?? 0,
                'Copied ConfigMaps': a.status?.copiedConfigMaps?.length ?? 0,
              },
            }).map(([heading, values]) => (
              <article className="cat-panel" key={heading}>
                <h2>{heading}</h2>
                <dl>
                  {Object.entries(values).map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
            <article className="cat-panel">
              <h2>Conditions</h2>
              {a.status?.conditions?.length ? (
                a.status.conditions.map((c) => (
                  <p key={c.type}>
                    <strong>
                      {c.type} · {c.status}
                    </strong>
                    <br />
                    {c.reason} {c.message}
                    <br />
                    {local(c.lastTransitionTime)}
                  </p>
                ))
              ) : (
                <p>No conditions reported yet.</p>
              )}
            </article>
          </div>
        </>
      )}
    </>
  );
}
