import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F07',
    title: 'History state synchronisation',
    description:
      'Navigation pushes a history entry and Back and Forward move the current marker.',
    expectedBehavior:
      'Back and forward move the current marker when sync is on.',
    controls: [
      { name: 'sync', label: 'Sync history', type: 'checkbox', default: true },
    ],
    api: [
      {
        kind: 'property',
        name: 'syncHistory, historyState',
        description:
          'Navigation pushes a history entry and Back and Forward move the current marker.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products' },
      { label: 'Footwear', href: '#footwear' },
      { label: 'Trail shoes' },
    ];
    const log = document.createElement('output');
    log.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    log.textContent = 'Log: empty';
    const write = (line: string) => {
      log.textContent =
        `${line}\n${log.textContent === 'Log: empty' ? '' : log.textContent}`.trim();
    };
    queueMicrotask(() => trail.after(log));
    trail.interceptLinks = true;
    trail.syncHistory = values.sync === true;
    trail.addEventListener('war-breadcrumb-navigate', () =>
      write(`history state ${JSON.stringify(trail.historyState)}`),
    );
    queueMicrotask(() => {
      const back = document.createElement('button');
      back.type = 'button';
      back.textContent = 'Back';
      back.addEventListener('click', () => history.back());
      const forward = document.createElement('button');
      forward.type = 'button';
      forward.textContent = 'Forward';
      forward.addEventListener('click', () => history.forward());
      trail.before(back, forward);
    });
  },
);
