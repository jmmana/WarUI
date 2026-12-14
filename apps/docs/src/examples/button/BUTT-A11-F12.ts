import type { WarButton } from '@warlockcode/warui';
import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A11-F12',
  title: 'Lazy-Loaded Icons with Reserved Space',
  description:
    'iconLoader fetches an icon the first time its name is used. The icon slot keeps its size while loading, so the button does not shift.',
  tag: 'war-button',
  markup: '<war-button icon="lazy-archive">Archive</war-button>',
  code: "button.iconLoader = (name) => import('./icons/' + name + '.js').then((m) => m.path);",
  setup: (element) => {
    (element as WarButton).iconLoader = async () => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return 'M3 4h18v4H3zM5 8h14v12H5zM10 12h4';
    };
  },
  actions: [
    [
      'Measure width now',
      (element) => {
        const slot = element.shadowRoot?.querySelector('[part=icon]');
        return JSON.stringify({
          pending: slot?.hasAttribute('data-icon-pending') ?? null,
          width: Math.round(element.getBoundingClientRect().width),
        });
      },
    ],
  ],
});
