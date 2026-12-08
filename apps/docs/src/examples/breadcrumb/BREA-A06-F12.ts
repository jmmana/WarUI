import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F12',
    title: 'Trail persistence',
    description: 'A history trail is saved and restored after a reload.',
    expectedBehavior: 'After a reload the trail is restored.',
    controls: [
      {
        name: 'storage',
        label: 'Storage',
        type: 'select',
        default: 'memory',
        options: [
          { value: 'memory', label: 'memory' },
          { value: 'session', label: 'session' },
          { value: 'local', label: 'local' },
        ],
      },
      { name: 'key', label: 'Key', type: 'text', default: 'war-demo-trail' },
    ],
    api: [
      {
        kind: 'property',
        name: 'persistKey, storage, restore()',
        description: 'A history trail is saved and restored after a reload.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    out.textContent = 'Output: empty';
    queueMicrotask(() => trail.after(out));
    trail.trailType = 'history';
    trail.interceptLinks = true;
    trail.persistKey = String(values.key);
    trail.storage = String(values.storage) as 'memory';
    trail.items = [];
    trail.restore();
    queueMicrotask(() => {
      for (const label of ['Docs', 'Pricing', 'Blog']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `Visit ${label}`;
        button.addEventListener('click', () => {
          trail.items = [
            ...trail.items,
            { label, href: `#${label.toLowerCase()}` },
          ];
        });
        trail.before(button);
      }
      const reload = document.createElement('button');
      reload.type = 'button';
      reload.textContent = 'Reload trail';
      reload.addEventListener('click', () => {
        trail.items = [];
        out.textContent = trail.restore()
          ? 'Restored from storage'
          : 'Nothing saved';
      });
      trail.before(reload);
    });
  },
);
