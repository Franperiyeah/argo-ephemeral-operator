import { describeError } from '../../api/client';
import { notify } from '../Feedback';
import { useState } from 'react';
import { Dialog } from '../Dialog';
import { useCreateEnvironment } from '../../hooks/useEphemeralApps';
import { demo } from '../../api/demo';
function pairs(raw: string) {
  if (!raw.trim()) return undefined;
  const obj = raw.trim().startsWith('{')
    ? JSON.parse(raw)
    : Object.fromEntries(
        raw
          .split('\n')
          .filter((l) => l.trim())
          .map((line) => {
            const i = line.indexOf(':');
            if (i <= 0) throw Error();
            return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
          }),
      );
  if (
    !obj ||
    Array.isArray(obj) ||
    Object.entries(obj).some(([k, v]) => !k || typeof v !== 'string')
  )
    throw Error();
  return obj;
}
export function CreateAppModal({ onClose }: { onClose: () => void }) {
  const create = useCreateEnvironment();
  const [page, show] = useState(0),
    [auto, toggle] = useState(true),
    [error, report] = useState('');
  const [groups, change] = useState<number[][]>([[], []]);
  const sections = ['Basic', 'Secrets', 'ConfigMaps', 'Sync policy'];

  function panel(i: number) {
    return {
      role: 'tabpanel',
      className: 'cat-tab-content',
      id: 'panel-' + i,
      'aria-labelledby': 'tab-' + i,
      hidden: page !== i,
    };
  }
  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) || '').trim();
    const name = read('name'),
      repoURL = read('repo'),
      path = read('path'),
      date = read('date');
    if (!name || !repoURL || !path || !(Date.parse(date) > Date.now())) {
      show(0);
      report('Enter a name, repository, path and future expiration.');
      return;
    }
    if (name === 'create') {
      show(0);
      report('The API reserves the name "create". Choose a different name.');
      return;
    }
    function refs(i: number) {
      return groups[i].map((id) => {
        const key = i + '-' + id;
        const name = read(key + 'name');
        if (!name) throw Error();
        const ns = read(key + 'ns');
        const values = pairs(read(key + 'values'));
        const hasValues = values && Object.keys(values).length > 0;
        if ((!ns && !hasValues) || (i && ns && hasValues)) throw Error();
        return {
          name,
          sourceNamespace: ns,
          [i ? 'data' : 'values']: hasValues ? values : undefined,
        };
      });
    }
    let secrets, configMaps;
    try {
      secrets = refs(0);
    } catch {
      show(1);
      report('Each secret needs a name and a source namespace or inline values.');
      return;
    }
    try {
      configMaps = refs(1);
    } catch {
      show(2);
      report('Each ConfigMap needs a name and either a source namespace or inline data.');
      return;
    }
    report('');
    create.mutate(
      {
        metadata: { name, namespace: read('ns') || 'default' },
        spec: {
          repoURL,
          path,
          targetRevision: read('revision') || 'HEAD',
          expirationDate: new Date(date).toISOString(),
          namespaceName: read('generated') || undefined,
          secrets: secrets.length ? secrets : undefined,
          configMaps: configMaps.length ? configMaps : undefined,
          syncPolicy: auto
            ? { automated: { prune: data.has('prune'), selfHeal: data.has('heal') } }
            : undefined,
        },
      },
      {
        onSuccess: () => {
          notify('Creation requested for ' + (read('ns') || 'default') + '/' + name);
          onClose();
        },
      },
    );
  }
  return (
    <Dialog drawer title="Create environment" close={onClose}>
      <div className="cat-dialog-body">
        <div className="cat-tabs" role="tablist" aria-label="Environment configuration">
          {sections.map((s, i) => (
            <button
              type="button"
              key={s}
              role="tab"
              id={'tab-' + i}
              aria-selected={page === i}
              aria-controls={'panel-' + i}
              tabIndex={i === page ? 0 : -1}
              className="cat-tab"
              onKeyDown={(e) => {
                const count = sections.length;
                const next = (
                  {
                    ArrowRight: (i + 1) % count,
                    ArrowLeft: (i + count - 1) % count,
                    Home: 0,
                    End: count - 1,
                  } as Record<string, number>
                )[e.key];
                if (next === undefined) return;
                e.preventDefault();
                show(next);
                document.getElementById('tab-' + next)?.focus();
              }}
              onClick={() => show(i)}
            >
              {s}
            </button>
          ))}
        </div>
        <form
          id="create-app"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!create.isPending) submit(e.currentTarget);
          }}
        >
          <div {...panel(0)}>
            {[
              ['name', 'Name'],
              ['ns', 'Namespace', 'default'],
              ['repo', 'Repository URL'],
              ['path', 'Path'],
              ['revision', 'Target revision', 'HEAD'],
              ['date', 'Expiration · local time'],
              ['generated', 'Generated namespace (optional)'],
            ].map(([key, title, value]) => (
              <label key={key}>
                {title}
                <input
                  required={['name', 'repo', 'path', 'date'].includes(key)}
                  type={key === 'date' ? 'datetime-local' : 'text'}
                  className="cat-control"
                  defaultValue={value}
                  name={key}
                />
              </label>
            ))}
          </div>
          {groups.map((group, i) => {
            function set(ids: number[]) {
              change(groups.map((g, j) => (j === i ? ids : g)));
            }
            return (
              <div key={i} {...panel(i + 1)}>
                <p>
                  {demo ? 'Use fictional values only. ' : ''}Enter a source namespace or inline JSON
                  with string values or one key: value per line.
                </p>
                {group.map((id) => {
                  const key = i + '-' + id;
                  return (
                    <fieldset key={key}>
                      <legend>
                        {i ? 'ConfigMap' : 'Secret'} {id + 1}
                      </legend>
                      <label>
                        Name
                        <input required className="cat-control" name={key + 'name'} />
                      </label>
                      <label>
                        Source namespace
                        <input className="cat-control" name={key + 'ns'} />
                      </label>
                      <label>
                        Inline {i ? 'data' : 'values'}
                        <textarea
                          autoComplete="off"
                          className="cat-control cat-text-mono"
                          name={key + 'values'}
                        />
                      </label>
                      <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={() => set(group.filter((n) => n !== id))}
                      >
                        Remove
                      </button>
                    </fieldset>
                  );
                })}
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => set([...group, Math.max(-1, ...group) + 1])}
                >
                  ＋ Add {i ? 'ConfigMap' : 'secret'}
                </button>
              </div>
            );
          })}
          <div {...panel(3)}>
            {[
              ['auto', 'Automated sync'],
              ['prune', 'Prune resources removed from Git'],
              ['heal', 'Self heal manual changes'],
            ].map(([key, title]) => (
              <label key={key}>
                <input
                  name={key}
                  type="checkbox"
                  className="cat-choice"
                  disabled={key !== 'auto' && !auto}
                  defaultChecked
                  onChange={(e) => {
                    if (key === 'auto') toggle(e.target.checked);
                  }}
                />{' '}
                {title}
              </label>
            ))}
          </div>
          {(error || create.isError) && (
            <p role="alert" ref={(el) => el?.scrollIntoView({ block: 'nearest' })}>
              {error || describeError(create.error)}
            </p>
          )}
        </form>
      </div>
      <footer className="cat-dialog-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button
          form="create-app"
          type="submit"
          className="btn btn-primary"
          aria-busy={create.isPending}
          disabled={create.isPending}
        >
          Create
        </button>
      </footer>
    </Dialog>
  );
}
