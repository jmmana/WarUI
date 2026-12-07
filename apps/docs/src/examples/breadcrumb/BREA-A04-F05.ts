import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F05',
    title: 'Up navigation',
    description:
      'An Up control goes to the parent and is disabled at the root.',
    expectedBehavior:
      'The control moves to the parent and is disabled at the root.',
    controls: [
      {
        name: 'shortcut',
        label: 'Alt+ArrowUp shortcut',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'goUp(), canGoUp, upShortcut',
        description:
          'An Up control goes to the parent and is disabled at the root.',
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
    trail.upShortcut = values.shortcut === true;
    trail.interceptLinks = true;
    trail.addEventListener('war-breadcrumb-navigate', (event) =>
      write(
        `up -> index ${(event as CustomEvent<{ index: number }>).detail.index}`,
      ),
    );
    queueMicrotask(() => {
      const up = document.createElement('button');
      up.type = 'button';
      up.textContent = 'Up';
      const sync = () => {
        up.disabled = !trail.canGoUp;
      };
      up.addEventListener('click', () => {
        void trail.goUp().then(sync);
      });
      trail.before(up);
      void trail.updateComplete.then(sync);
    });
  },
);
