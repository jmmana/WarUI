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
    featureId: 'BUTT-A14-F16',
    title: 'Major-version codemod with dry run',
    description:
      'The codemod rewrites static war-button tags from kind to variant and flags dynamic or conflicting cases for review.',
    expectedBehavior:
      'The diff previews the change without touching the source; dynamic attributes and conflicts are listed as manual review notes.',
    controls: [
      {
        name: 'source',
        label: 'Source',
        type: 'text',
        default: '<war-button kind="outline">Save</war-button>',
      },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const result = warButtonCodemod(
        String(values.source || '<war-button kind="outline">Save</war-button>'),
      );
      const diff = doc.createElement('pre');
      diff.textContent = result.diff || 'No changes.';
      const notes = doc.createElement('ul');
      for (const note of result.notes)
        notes.append(
          Object.assign(doc.createElement('li'), { textContent: note }),
        );
      target.append(button(doc, 'Save'), diff, notes);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save') + '\nnpx warui-codemod button-v3 --dry-run',
);
