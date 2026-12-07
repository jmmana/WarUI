import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A05-F08',
    title: 'Drop target items',
    description:
      'Dragging a file or text over a step highlights it and reports the drop.',
    expectedBehavior: 'Dropping on a step highlights it and logs the event.',
    controls: [
      {
        name: 'accept',
        label: 'Accept types',
        type: 'select',
        default: 'text/plain',
        options: [
          { value: 'text/plain', label: 'text/plain' },
          { value: 'text/uri-list', label: 'text/uri-list' },
          { value: 'any', label: 'any' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'dropTarget, acceptTypes',
        description:
          'Dragging a file or text over a step highlights it and reports the drop.',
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
    trail.dropTarget = true;
    trail.acceptTypes = values.accept === 'any' ? [] : [String(values.accept)];
    trail.addEventListener('war-breadcrumb-drop', (event) =>
      write(
        `war-breadcrumb-drop ${String((event as CustomEvent<Record<string, unknown>>).detail.index)}`,
      ),
    );
    queueMicrotask(() => {
      const chip = document.createElement('span');
      chip.draggable = true;
      chip.textContent = 'Drag me';
      chip.style.cssText =
        'display:inline-block;border:1px solid currentColor;padding:0 0.5em;cursor:grab';
      chip.addEventListener('dragstart', (event) =>
        event.dataTransfer?.setData('text/plain', 'file.txt'),
      );
      trail.before(chip);
    });
  },
);
