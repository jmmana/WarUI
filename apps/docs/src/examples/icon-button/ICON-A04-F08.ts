import {
  check,
  iconButton,
  iconButtonExample as example,
  iconButtonSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F08',
    title: 'Persistence of toggle state',
    description:
      'persist-key stores a toggle button state under that key (persist-storage local or session); storage is optional.',
    expectedBehavior: 'Toggle it and reload: it stays toggled.',
    controls: [check('session', 'Session storage', false)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      target.append(
        row(
          doc,
          iconButton(doc, 'Pin', [
            ['icon', 'star'],
            ['toggle', true],
            ['persist-key', 'docs-pin'],
            ['persist-storage', v.session ? 'session' : 'local'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
      ['persist-key', 'docs-pin'],
    ]),
);
