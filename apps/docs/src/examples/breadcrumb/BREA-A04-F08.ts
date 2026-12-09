import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F08',
    title: 'Prefetch on intent',
    description:
      'Hovering or focusing a link fires one prefetch event per step.',
    expectedBehavior:
      'Hovering fires a prefetch event once per step after the delay.',
    controls: [
      {
        name: 'delay',
        label: 'Delay (ms)',
        type: 'number',
        default: 150,
        min: 0,
        max: 1000,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'prefetch, prefetchDelay',
        description:
          'Hovering or focusing a link fires one prefetch event per step.',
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
    trail.prefetch = true;
    trail.prefetchDelay = Number(values.delay);
    trail.addEventListener('war-breadcrumb-prefetch', (event) =>
      write(`prefetch ${(event as CustomEvent<{ href: string }>).detail.href}`),
    );
  },
);
