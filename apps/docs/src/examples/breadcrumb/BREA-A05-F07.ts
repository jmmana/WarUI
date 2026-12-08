import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F07',
    title: 'Copy path',
    description:
      'One button copies the path in the chosen format and confirms it.',
    expectedBehavior: 'The path is copied and a confirmation is announced.',
    controls: [
      { name: 'separator', label: 'Separator', type: 'text', default: ' / ' },
      {
        name: 'format',
        label: 'Format',
        type: 'select',
        default: 'text',
        options: [
          { value: 'text', label: 'text' },
          { value: 'markdown', label: 'markdown' },
          { value: 'url', label: 'url' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'copyPath(), copyFormat',
        description:
          'One button copies the path in the chosen format and confirms it.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      {
        label: 'Home',
        href: '#home',
        siblings: [
          { label: 'Home', href: '#home' },
          { label: 'Blog', href: '#blog' },
          { label: 'Shop', href: '#shop' },
        ],
      },
      {
        label: 'Products',
        href: '#products',
        siblings: [
          { label: 'Products', href: '#products' },
          { label: 'Services', href: '#services' },
          { label: 'Support', href: '#support' },
        ],
      },
      {
        label: 'Footwear',
        children: [
          { label: 'Trail shoes', href: '#trail' },
          { label: 'Road shoes', href: '#road' },
          { label: 'Sandals', href: '#sandals' },
          { label: 'Boots', href: '#boots' },
        ],
      },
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
    trail.copyButton = true;
    trail.pathSeparator = String(values.separator);
    trail.copyFormat = String(values.format) as 'text';
    trail.addEventListener('war-breadcrumb-copied', (event) =>
      write(
        `war-breadcrumb-copied ${JSON.stringify((event as CustomEvent<Record<string, unknown>>).detail.text)}`,
      ),
    );
  },
);
