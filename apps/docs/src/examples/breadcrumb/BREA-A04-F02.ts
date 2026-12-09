import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F02',
    title: 'Click events and cancellation',
    description: 'Every click fires a cancelable event before any navigation.',
    expectedBehavior: 'Cancelling stops navigation and the event is logged.',
    controls: [
      {
        name: 'cancel',
        label: 'Cancel clicks',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'war-breadcrumb-item-click',
        description:
          'Every click fires a cancelable event before any navigation.',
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
    trail.addEventListener('war-breadcrumb-item-click', (event) => {
      write(
        `item-click index ${(event as CustomEvent<{ index: number }>).detail.index}`,
      );
      if (values.cancel === true) event.preventDefault();
    });
    trail.addEventListener('war-breadcrumb-navigate', () => write('navigate'));
  },
);
