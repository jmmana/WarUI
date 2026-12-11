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
    featureId: 'BUTT-A14-F18',
    title: 'Standalone project export',
    description:
      'The configuration becomes a local Vite reproduction with an exact package version, zipped in the browser.',
    expectedBehavior:
      'The file list and archive size update; an invalid version is rejected with a message instead of a download.',
    controls: [
      {
        name: 'version',
        label: 'Package version',
        type: 'text',
        default: '1.0.0',
      },
      { name: 'label', label: 'Label', type: 'text', default: 'Save' },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      target.append(button(doc, String(values.label || 'Save')));
      try {
        const files = warButtonExportProject(
          {
            label: String(values.label || 'Save'),
            variant: 'solid',
            loading: false,
            disabled: false,
          },
          String(values.version),
        );
        const zip = warButtonProjectZip(files);
        output.textContent = `${Object.keys(files).join(', ')} - archive ${zip.byteLength} bytes`;
      } catch (error) {
        output.textContent = String(
          error instanceof Error ? error.message : error,
        );
      }
      target.append(output);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nwarButtonProjectZip(warButtonExportProject(config, '1.0.0'))",
);
