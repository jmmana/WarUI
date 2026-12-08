import {
  choice,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F10',
    title: 'Portals and micro-frontends',
    description:
      'Registers scoped custom element tags via defineWarCopyButton() / registerCopyButton() and mounts into isolated containers with automatic cleanup on destroy().',
    expectedBehavior:
      'Two micro-frontend prefixes register independently without global tag clashes and clean up their containers on unmount.',
    controls: [
      choice('prefix', 'Tag prefix', 'app-a', ['app-a', 'app-b', 'checkout']),
      choice('container', 'Container', 'light', ['light', 'shadow']),
    ],
    api: [
      {
        kind: 'function',
        name: 'defineWarCopyButton(), registerCopyButton(), mountCopyButton()',
        description:
          'Idempotent scoped tag registration and container mounting for micro-frontends.',
      },
    ],
    async render(target, state) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const prefix = String(state.prefix);

      const host = doc.createElement('div');
      target.append(host);
      const mountRoot: Element =
        state.container === 'shadow'
          ? (host.attachShadow({ mode: 'open' }).appendChild(
              doc.createElement('div'),
            ) as Element)
          : host;

      const mounted = m.mountCopyButton(
        mountRoot,
        { value: `scoped-${prefix}-value`, variant: 'outlined' },
        { prefix, labelText: `Copy (${prefix}-copy-button)` },
      );

      const info = doc.createElement('pre');
      info.textContent = `Mounted <${mounted.tagName}> inside ${String(state.container)} container`;
      target.append(info);
    },
  },
  (frame) =>
    frame === 'html'
      ? `import { mountCopyButton } from '@warlockcode/warui';\nconst { element, destroy } = mountCopyButton(container, { value: 'scoped' }, { prefix: 'app-a' });`
      : copyButtonSource(frame, 'Copy (app-a-copy-button)', [
          ['value', 'scoped-app-a-value'],
        ]),
);
