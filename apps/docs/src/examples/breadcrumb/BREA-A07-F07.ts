import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A07-F07',
    title: 'Announcements of trail changes',
    description:
      'Navigation adds a short status message; the first load adds none.',
    expectedBehavior:
      'Each navigation adds a message and the first load adds none.',
    controls: [
      {
        name: 'level',
        label: 'Verbosity',
        type: 'select',
        default: 'brief',
        options: [
          { value: 'brief', label: 'brief' },
          { value: 'detailed', label: 'detailed' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'announce, announceLevel',
        description:
          'Navigation adds a short status message; the first load adds none.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
      { label: 'Trail shoes', href: '#trail' },
      { label: 'Model X200' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    out.textContent = 'Inspector: loading';
    queueMicrotask(() => trail.after(out));
    const inspect = (render: (root: ShadowRoot) => string) =>
      void trail.updateComplete.then(() => {
        out.textContent = `Inspector\n${render(trail.shadowRoot as ShadowRoot)}`;
      });
    trail.announce = true;
    trail.announceLevel = String(values.level) as 'brief';
    trail.interceptLinks = true;
    const watch = () =>
      void trail.updateComplete.then(() => {
        out.textContent = `Announcement: "${trail.shadowRoot?.querySelector('[part="announcer"]')?.textContent?.trim() ?? ''}"`;
      });
    trail.addEventListener('war-breadcrumb-navigate', () =>
      setTimeout(watch, 30),
    );
    out.textContent = 'Announcement: "" (none on first load)';
  },
);
