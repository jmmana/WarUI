import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A10-F05',
  title: 'Vue adapter: plugin and useToast composable',
  description:
    'WarToastPlugin, useToast, useToasterState, WAR_TOASTER and $toast are exported from @warlockcode/warui-vue.',
  expectedBehavior:
    'WarToastPlugin, useToast, useToasterState, WAR_TOASTER and $toast are exported from @warlockcode/warui-vue. The button drives the same core store the adapter wraps.',

  code: "app.use(WarToastPlugin, { toasterId: 'main' });\n// const toast = useToast(); toast.show('Saved'); this.$toast.show('Hi');",
  run({ button, log, store }) {
    button('Show through the shared store', () => {
      const handle = store.show('From the vue adapter store', {
        duration: 3000,
      });
      log(`shown ${handle.id}; toasts now: ${store.getAll().length}`);
    });
  },
});
