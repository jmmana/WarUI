import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import {
  warButtonExportStory,
  warButtonExportProject,
  warButtonProjectZip,
  type WarButtonExportConfig,
} from '../../../../../packages/components/src/components/button/button-export.js';
export default buttonExample(
  {
    featureId: 'BUTT-A14-F17',
    title: 'Storybook CSF export',
    description:
      'The current configuration exports as portable Web Components CSF with an optional play function.',
    expectedBehavior:
      'The generated story reflects label, variant, loading and disabled; the play function is included only when enabled.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Save' },
      choice('variant', 'Variant', 'solid', [
        'solid',
        'outline',
        'ghost',
        'text',
        'link',
      ]),
      check('loading', 'Loading', false),
      check('disabled', 'Disabled', false),
      check('play', 'Include play function', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const config: WarButtonExportConfig = {
        label: String(values.label || 'Save'),
        variant: String(
          values.variant || 'solid',
        ) as WarButtonExportConfig['variant'],
        loading: Boolean(values.loading),
        disabled: Boolean(values.disabled),
      };
      const el = button(doc, config.label);
      el.setAttribute('variant', config.variant);
      if (config.loading) el.setAttribute('loading', '');
      if (config.disabled) el.setAttribute('disabled', '');
      const code = doc.createElement('pre');
      code.textContent = warButtonExportStory(
        config,
        'Configured',
        Boolean(values.play),
      );
      target.append(el, code);
    },
  },
  (frame) => buttonSource(frame, 'Save') + '\nwarButtonExportStory(config)',
);
