import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F12',
    title: 'Theme export and import',
    description: 'A versioned theme file moves between trails.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'bad',
        label: 'Import a broken file',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'exportTheme(), importTheme(), themeVersion',
        description: 'A versioned theme file moves between trails.',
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
    trail.tokens = { radius: '4px' };
    trail.theme = 'dark';
    const copy = document.createElement('war-breadcrumb');
    const text = values.bad ? '{"themeVersion":99}' : trail.exportTheme();
    show(
      () =>
        `accepted=${copy.importTheme(text)} version=${trail.themeVersion}\n${text}`,
    );
  },
);
