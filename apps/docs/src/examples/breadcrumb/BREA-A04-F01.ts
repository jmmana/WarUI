import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F01',
    title: 'Client-side routing',
    description:
      'A simulated router handles plain clicks, so the page never reloads.',
    expectedBehavior:
      'Clicks go to the router and are logged; with interception off the link follows its href.',
    controls: [
      {
        name: 'intercept',
        label: 'Intercept links',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'router, interceptLinks',
        description:
          'A simulated router handles plain clicks, so the page never reloads.',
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
    trail.interceptLinks = values.intercept === true;
    trail.router = (href) => write(`router.navigate(${href})`);
  },
);
