import { useState } from 'react';
import { Dialog } from '../Dialog';
import { useExtendExpiration, useDeleteEnvironment } from '../../hooks/useEphemeralApps';
import type { EphemeralApplication } from '../../api/types';
export function UpdateAppModal({
  app,
  remove,
  onClose,
}: {
  app: EphemeralApplication;
  remove: boolean;
  onClose: () => void;
}) {
  const update = useExtendExpiration(),
    del = useDeleteEnvironment(),
    [date, setDate] = useState('');
  const { name, namespace = 'default' } = app.metadata;
  const action = remove ? 'Delete environment' : 'Update expiration';
  return (
    <Dialog title={action} close={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const opts = { onSuccess: onClose };
          if (remove) del.mutate({ name, namespace }, opts);
          else
            update.mutate({ name, namespace, expirationDate: new Date(date).toISOString() }, opts);
        }}
      >
        <strong>
          {namespace} / {name}
        </strong>
        {remove ? (
          <p>
            This removes the environment and its deployed resources. This action cannot be undone.
          </p>
        ) : (
          <label>
            New expiration · local time
            <input
              required
              className="cat-control"
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        )}
        {(update.isError || del.isError) && (
          <p role="alert">Request failed. Check your access and try again.</p>
        )}
        <footer>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            disabled={update.isPending || del.isPending}
            className={'btn ' + (remove ? 'danger' : 'btn-primary')}
          >
            {action}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
