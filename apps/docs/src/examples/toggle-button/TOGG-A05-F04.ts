import {
  check,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A05-F04',
    title: 'Polite state announcements',
    description:
      'A polite status region announces "pressed" or "not pressed" (or your own words); announce-changes="false" silences it.',
    expectedBehavior: 'The announcement text appears below after every toggle.',
    controls: [check('announce-changes', 'Announce changes', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Mute', [
        ['announce-changes', v['announce-changes'] ? 'true' : 'false'],
      ]);
      t.addEventListener('war-change', () => {
        setTimeout(() => {
          log.textContent = `Live region: ${t.shadowRoot?.querySelector('[part=live]')?.textContent ?? ''}`;
        }, 50);
      });
      target.append(t, log);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', [['announce-changes', 'true']]),
);
