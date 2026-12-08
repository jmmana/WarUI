import {
  frameworkStage,
  onRemoved,
  windowFramework,
} from '../../lib/window-framework-example.js';

export default windowFramework(
  {
    featureId: 'WIND-A10-F04',
    title: 'Vue integration',
    description:
      'The generated Vue wrapper with v-model:open and slot content, without update loops.',
    expectedBehavior:
      'Closing the window updates the Vue ref; Open sets it back.',
    async render(target) {
      await import('@warlockcode/warui');
      const [{ WarWindow }, { createApp, h, ref }] = await Promise.all([
        import('@warlockcode/warui-vue'),
        import('vue'),
      ]);
      const { stage } = frameworkStage(target);
      const app = createApp({
        setup() {
          const open = ref(true);
          return () => [
            h('button', { onClick: () => (open.value = true) }, 'Open'),
            h(
              WarWindow,
              {
                boundary: 'parent',
                x: '10',
                y: '40',
                width: '260',
                height: '160',
                heading: 'Vue window',
                open: open.value,
                'onUpdate:open': (value: boolean) => (open.value = value),
              },
              { default: () => 'Rendered by Vue.' },
            ),
            h('output', `ref: ${open.value}`),
          ];
        },
      });
      app.mount(stage);
      onRemoved(target, () => app.unmount());
    },
  },
  {
    vue: `<WarWindow v-model:open="open" heading="Vue window">Content</WarWindow>`,
  },
);
