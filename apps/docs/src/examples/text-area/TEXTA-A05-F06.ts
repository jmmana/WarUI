import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F06',
    title: 'Revision history and diff',
    description:
      'Maintains a capped local list of document versions and renders semantic insertions and deletions with one-click restore.',
    expectedBehavior:
      'Opening History shows saved versions, semantic diff summary, and Restore buttons to revert to an earlier draft.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Release announcement'],
        ['version-history', true],
        ['max-versions', '10'],
        ['value', 'WarUI 2.1 adds collaborative editing and local diffing.'],
      ]) as HTMLElement & {
        versions: unknown[];
        openVersions?: () => void;
        saveVersion?: (label?: string) => unknown;
      };
      el.versions = [
        {
          id: 'v1',
          label: 'Initial draft',
          value: 'WarUI 2.0 adds new form controls.',
          timestamp: Date.now() - 120_000,
        },
        {
          id: 'v2',
          label: 'Review update',
          value: 'WarUI 2.1 adds collaborative editing.',
          timestamp: Date.now() - 30_000,
        },
      ];
      el.openVersions?.();
      const status = readout(doc, 'Compare versions or save a new snapshot.');
      const bar = actions(doc, [
        {
          label: 'Save snapshot',
          onClick: async () => {
            await el.saveVersion?.(`Snapshot #${el.versions.length + 1}`);
            status.textContent = 'Saved new local revision.';
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Release announcement'],
      ['version-history', true],
      ['max-versions', '10'],
    ]),
);
