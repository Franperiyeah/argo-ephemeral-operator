import { Icon } from '../../components/Icon';
import { describeError } from '../../api/client';
import { Loading } from '../../components/Feedback';
import { useState } from 'react';
import { useEphemeralApps, useMetrics } from '../../hooks/useEphemeralApps';
import { MetricsCards } from '../../components/MetricsCards/MetricsCards';
import { EphemeralAppTable } from '../../components/EphemeralAppTable/EphemeralAppTable';
import { CreateAppModal } from '../../components/CreateAppModal/CreateAppModal';
export function Dashboard() {
  const apps = useEphemeralApps(),
    metrics = useMetrics();
  const [create, setCreate] = useState(false);
  return (
    <>
      <div className="cat-page-header">
        <div>
          <h1>Environments</h1>
          {apps.dataUpdatedAt > 0 && (
            <small className="stamp">
              <span className={apps.isError ? 'stale' : ''} />
              {apps.isError ? 'Last successful update' : 'Updated'}{' '}
              {new Date(apps.dataUpdatedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </small>
          )}
        </div>
        <div className="cat-toolbar">
          <button
            className="btn btn-secondary"
            disabled={apps.isFetching || metrics.isFetching}
            onClick={() => {
              apps.refetch();
              metrics.refetch();
            }}
          >
            <Icon name="refresh" /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setCreate(true)}>
            ＋ Create environment
          </button>
        </div>
      </div>
      <MetricsCards metrics={metrics.data} />
      {metrics.isError && <p role="alert">Metrics unavailable.</p>}
      {apps.isError && (
        <p role="alert">
          {apps.data ? 'Refresh failed. Showing previous results.' : 'Cannot load environments.'}{' '}
          {describeError(apps.error)}
        </p>
      )}
      {apps.isLoading ? <Loading /> : apps.data && <EphemeralAppTable environments={apps.data} />}
      {create && <CreateAppModal onClose={() => setCreate(false)} />}
    </>
  );
}
