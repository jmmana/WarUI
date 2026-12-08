import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F06',
    title: 'Leave guard',
    description: 'Navigation waits for a guard that can ask for confirmation.',
    expectedBehavior:
      'Navigation waits for the guard and a pending state shows.',
    controls: [
      {
        name: 'result',
        label: 'Guard result',
        type: 'select',
        default: 'allow',
        options: [
          { value: 'allow', label: 'allow' },
          { value: 'block', label: 'block' },
        ],
      },
      {
        name: 'delay',
        label: 'Delay (ms)',
        type: 'number',
        default: 600,
        min: 0,
        max: 3000,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'beforeNavigate, guardPending',
        description:
          'Navigation waits for a guard that can ask for confirmation.',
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
    trail.beforeNavigate = async () => {
      write('guard pending...');
      await new Promise((resolve) => setTimeout(resolve, Number(values.delay)));
      return values.result === 'allow';
    };
    trail.addEventListener('war-breadcrumb-navigate', () => write('navigated'));
    trail.addEventListener('war-breadcrumb-navigate-blocked', () =>
      write('blocked'),
    );
  },
);
