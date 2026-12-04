import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A08-F06',
  title: 'Forms and state integration',
  description:
    'The badge reports changes as war-change events and takes a plain value, so a form library can register it as a controlled input (register, Controller, FormControl). The demo tracks value, dirty and touched the way those libraries do.',
  expectedBehavior:
    'The library state shows the value, dirty and touched flags.',
  controls: [
    {
      name: 'library',
      label: 'Library',
      type: 'select',
      default: 'react-hook-form',
      options: [
        { value: 'react-hook-form', label: 'react-hook-form' },
        { value: 'angular-forms', label: 'angular-forms' },
        { value: 'vee-validate', label: 'vee-validate' },
      ],
    },
  ],
  apiName: 'register, Controller, FormControl',
  label: '',
  attributes: (v) => [['value', '0']],
  setup: async (el, v) => {
    const m = await import('@warlockcode/warui');
    const log: string[] = [];
    const form = { value: 0, dirty: false, touched: false };
    m.listenBadge(el, 'war-change', (event) => {
      form.value = Number(event.detail.value);
      form.dirty = form.value !== 0;
    });
    el.addEventListener('focusout', () => {
      form.touched = true;
    });
    el.increment(2);
    el.dispatchEvent(new FocusEvent('focusout'));
    el.dataset.report = `${String(v.library)}\n${JSON.stringify(form)}`;
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [['value', '0']],
  sourceExtra: "// register('unread') / <Controller /> / new FormControl(0)",
});
