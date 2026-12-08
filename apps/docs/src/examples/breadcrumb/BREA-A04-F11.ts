import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F11',
    title: 'Programmatic navigation',
    description:
      'Methods change the trail and fire the same events as a click.',
    expectedBehavior: 'Each call changes the trail and logs the same events.',
    controls: [
      {
        name: 'method',
        label: 'Method',
        type: 'select',
        default: 'push',
        options: [
          { value: 'push', label: 'push' },
          { value: 'replaceLast', label: 'replaceLast' },
          { value: 'navigateTo', label: 'navigateTo' },
          { value: 'getTrail', label: 'getTrail' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'navigateTo(), push(), replaceLast(), getTrail()',
        description:
          'Methods change the trail and fire the same events as a click.',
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
    trail.addEventListener('war-breadcrumb-trail-change', (event) =>
      write(
        `trail-change ${(event as CustomEvent<{ action: string }>).detail.action}`,
      ),
    );
    trail.addEventListener('war-breadcrumb-navigate', (event) =>
      write(
        `navigate ${(event as CustomEvent<{ index: number }>).detail.index}`,
      ),
    );
    queueMicrotask(() => {
      const run = document.createElement('button');
      run.type = 'button';
      run.textContent = `Run ${String(values.method)}()`;
      run.addEventListener('click', () => {
        if (values.method === 'push')
          trail.push({
            label: `Step ${trail.getTrail().length + 1}`,
            href: '#step',
          });
        else if (values.method === 'replaceLast')
          trail.replaceLast({ label: 'Replaced' });
        else if (values.method === 'navigateTo') void trail.navigateTo(0);
        else
          write(
            `getTrail: ${trail
              .getTrail()
              .map((item) => item.label)
              .join(' > ')}`,
          );
      });
      trail.before(run);
    });
  },
);
