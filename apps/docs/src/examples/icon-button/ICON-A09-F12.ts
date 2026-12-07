import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import {
  ICON_BUTTON_REFERENCE_STATES,
  createIconButton,
  createIconButtonDiagnostics,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F12',
    title: 'Visual regression and diagnostics',
    description:
      'A gallery of reference states and a local diagnostics panel that is off by default.',
    expectedBehavior:
      'The gallery shows combinations and the panel lists timings.',
    controls: [check('diagnostics', 'Diagnostics panel', false)],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const diag = createIconButtonDiagnostics(Boolean(v.diagnostics));
      const gallery = doc.createElement('div');
      diag.time('gallery', () => {
        for (const state of ICON_BUTTON_REFERENCE_STATES)
          gallery.append(
            createIconButton(doc, { label: 'Pin', icon: 'star', ...state }),
          );
      });
      target.append(gallery);
      log.textContent = v.diagnostics
        ? diag.entries.map((e) => `${e.name} ${e.ms.toFixed(2)}ms`).join('; ')
        : 'diagnostics off';
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
