import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F07',
    title: 'Modifier-key safety',
    description:
      'ignore-modifiers ignores Ctrl, Meta and Alt clicks so browser shortcuts do not change state.',
    expectedBehavior: 'With the option on, Ctrl-click does nothing.',
    controls: [check('ignore-modifiers', 'Ignore modifier clicks', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      target.append(
        toggleButton(
          doc,
          'Bold',
          v['ignore-modifiers'] ? [['ignore-modifiers', true]] : [],
        ),
        log,
      );
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['ignore-modifiers', true]]),
);
