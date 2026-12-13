import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import {
  warButtonMigrate,
  warButtonResolveDeprecatedProps,
  warButtonCodemod,
  warButtonMigrationMap,
  type WarButtonMigrationLibrary,
} from '../../../../../packages/components/src/components/button/button-migration.js';
export default buttonExample(
  {
    featureId: 'BUTT-A14-F14',
    title: 'Migration guide from other libraries',
    description:
      'Static JSX buttons from MUI, Ant Design, Chakra or Bootstrap convert to WarButton markup without evaluating input.',
    expectedBehavior:
      'The converted markup and migration notes update with the library and source; unsupported input only produces notes.',
    controls: [
      choice('library', 'Library', 'mui', [
        'mui',
        'antd',
        'chakra',
        'bootstrap',
      ]),
      {
        name: 'source',
        label: 'Source JSX',
        type: 'text',
        default: '<Button variant="contained" disabled>Save</Button>',
      },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const library = String(
        values.library || 'mui',
      ) as WarButtonMigrationLibrary;
      const result = warButtonMigrate(
        library in warButtonMigrationMap ? library : 'mui',
        String(values.source || '<Button variant="contained">Save</Button>'),
      );
      const code = doc.createElement('pre');
      code.textContent = result.code || 'No convertible Button found.';
      const notes = doc.createElement('ul');
      for (const note of result.notes)
        notes.append(
          Object.assign(doc.createElement('li'), { textContent: note }),
        );
      target.append(button(doc, result.label || 'Save'), code, notes);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') +
    "\nwarButtonMigrate('mui', '<Button variant=\"contained\">Save</Button>')",
);
