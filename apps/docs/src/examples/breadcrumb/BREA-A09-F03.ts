import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A09-F03',
    title: 'Translatable strings',
    description: 'A message table replaces built-in text.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'lang',
        label: 'Pack',
        type: 'select',
        default: 'fr',
        options: [
          { value: 'fr', label: 'French' },
          { value: 'de', label: 'German' },
          { value: 'en', label: 'English' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'messages, setMessages()',
        description: 'A message table replaces built-in text.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home', id: 'home' },
      { label: 'Shop', href: '#shop', id: 'shop' },
      { label: 'Shoes' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    queueMicrotask(() => trail.after(out));
    const show = (text: () => string) =>
      void trail.updateComplete.then(() => {
        out.textContent = `Inspector\n${text()}`;
      });
    const packs: Record<string, string> = {
      fr: 'Fil d\u2019Ariane',
      de: 'Brotkr\u00fcmelnavigation',
      en: 'Breadcrumb',
    };
    trail.setMessages({
      breadcrumbNavigation: packs[String(values.lang)] ?? 'Breadcrumb',
    });
    show(
      () =>
        `landmark=${trail.shadowRoot?.querySelector('nav')?.getAttribute('aria-label')}`,
    );
  },
);
