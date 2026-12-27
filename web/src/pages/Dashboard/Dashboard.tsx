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
          <p>Manage temporary deployments and their expiration.</p>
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
            ↻ Refresh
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
          Cannot load environments. Check your connection and ServiceAccount in Settings.
        </p>
      )}
      {apps.isLoading ? (
        <p role="status">Loading environments…</p>
      ) : (
        apps.data && <EphemeralAppTable environments={apps.data} />
      )}
      {create && <CreateAppModal onClose={() => setCreate(false)} />}
    </>
  );
}
