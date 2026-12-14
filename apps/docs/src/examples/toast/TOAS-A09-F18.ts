import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F18',
  title: 'Scoped and nested theming',
  description: 'Each toaster can have its own theme and tokens.',
  expectedBehavior:
    'The two toasters render different themes; changing one does not affect the other.',

  code: '<war-toaster toaster-id="shell" theme="light"></war-toaster>\n<war-toaster toaster-id="panel" theme="dark"></war-toaster>',
  run({ toast, button, log, region, create, toasterId }) {
    const second = region.ownerDocument.createElement('war-toaster');
    second.setAttribute('toaster-id', `${toasterId}-panel`);
    second.setAttribute('theme', 'dark');
    region.setAttribute('theme', 'light');
    region.after(second);
    button('Fire in light toaster', () =>
      toast('App shell (light)', { duration: 5000 }),
    );
    button('Fire in dark toaster', () => {
      create({ id: `${toasterId}-panel` }).show('Embedded panel (dark)', {
        duration: 5000,
      });
      log('panel toaster has its own theme');
    });
  },
});
