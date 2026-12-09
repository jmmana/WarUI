import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F11',
  'Touch and magnification',
  'Large touch targets widen the hit area without thickening the line.',
  {
    attributes: [['collapse-buttons', true]],
    setup: ({ s, log, button }) => {
      s.style.setProperty('--war-splitter-hit-area', '44px');
      button('Measure', () => {
        const bar = s.shadowRoot!.querySelector('[role=separator]')!;
        log(
          `line ${getComputedStyle(bar).flexBasis}, hit area ${s.style.getPropertyValue('--war-splitter-hit-area')}`,
        );
      });
      button('Large buttons', () => {
        s.touchTargets = 'large';
      });
    },
    code: "s.style.setProperty('--war-splitter-hit-area', '44px');\nbutton('Measure', () => { const bar = s.shadowRoot!.querySelector('[role=separator]')!; log(`line ${getComputedStyle(bar).flexBasis}, hit area ${s.style.getPropertyValue('--war-splitter-hit-area')}`); });\nbutton('Large buttons', () => { s.touchTargets = 'large'; });",
  },
);
