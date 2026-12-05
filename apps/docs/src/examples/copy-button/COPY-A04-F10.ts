import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F10',
    title: 'Persistence of settings',
    description:
      'Remembers format and formatting choices under a host-provided persist-key, degrading safely when storage is unavailable.',
    expectedBehavior:
      'Pick a format, click Reload instance to mount a fresh copy button with the same persist-key and see the format restored, or click Reset persisted.',
    controls: [choice('format', 'Format', 'csv', ['text', 'csv', 'tsv'])],
    render(target, state) {
      const doc = target.ownerDocument;
      const key = 'docs-copy-a04-f10';
      const el = copyButton(target, 'Copy table rows', [
        ['persist-key', key],
      ]);
      el.rows = [
        ['Region', 'Status'],
        ['us-east', 'healthy'],
      ];
      el.format = String(state.format);

      const actions = doc.createElement('div');
      actions.setAttribute('style', 'display:flex;gap:0.5rem;margin-block-start:0.5rem');
      const reloadBtn = doc.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.textContent = 'Reload instance';
      const clearBtn = doc.createElement('button');
      clearBtn.type = 'button';
      clearBtn.textContent = 'Reset persisted';
      const info = doc.createElement('p');
      info.textContent = `Active format: ${String(el.format)}`;

      reloadBtn.addEventListener('click', () => {
        const fresh = doc.createElement('war-copy-button') as HTMLElement &
          Record<string, unknown>;
        fresh.setAttribute('persist-key', key);
        doc.body.append(fresh);
        info.textContent = `Reloaded instance restored format: ${String(fresh.format)}`;
        fresh.remove();
      });
      clearBtn.addEventListener('click', () => {
        (el.reset as (opts?: { clearPersisted?: boolean }) => void)({
          clearPersisted: true,
        });
        info.textContent = `Persisted settings cleared. Format is now: ${String(el.format)}`;
      });

      actions.append(reloadBtn, clearBtn);
      target.append(actions, info);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy table rows', [
      ['persist-key', 'docs-copy-a04-f10'],
      ['format', 'csv'],
    ]),
);
