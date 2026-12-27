import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { demo } from '../../api/demo';
export function Settings() {
  const [token, set] = useState(''),
    [msg, notify] = useState('');
  const client = useQueryClient();
  function save(value: string) {
    if (demo) return;
    if (value) localStorage.setItem('k8s_token', value);
    else localStorage.removeItem('k8s_token');
    client.clear();
    set('');
    notify(value ? 'Token saved.' : 'Token removed.');
  }
  return (
    <>
      <h1>Settings</h1>
      <article className="cat-panel">
        <h2>Cluster access</h2>
        {demo ? (
          <p>
            Local demo · No cluster is connected. Changes reset on reload. Credentials are disabled.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save(token.trim());
            }}
          >
            <p>
              Use a Kubernetes ServiceAccount token. This browser stores it locally until you clear
              it or the session is rejected. Use a trusted device.
            </p>
            <label>
              ServiceAccount token
              <input
                className="cat-control"
                type="password"
                autoComplete="off"
                value={token}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <footer>
              <button type="button" className="btn btn-secondary" onClick={() => save('')}>
                Clear token
              </button>
              <button disabled={!token.trim()} className="btn btn-primary">
                Save token
              </button>
            </footer>
            <p role="status">{msg}</p>
          </form>
        )}
      </article>
    </>
  );
}
