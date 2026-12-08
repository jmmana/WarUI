import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A01-F06',
  'IME and composition handling',
  'Search waits until text composition ends.',
  {
    attributes: [
      ['label', 'Type with an input method'],
      ['debounce', '300'],
    ],
    actions: [
      [
        'Simulate composing',
        (box) => {
          const input = box.shadowRoot!.querySelector('input')!;
          input.dispatchEvent(new Event('compositionstart'));
          input.value = 'にほん';
          input.dispatchEvent(new InputEvent('input'));
          setTimeout(
            () => input.dispatchEvent(new Event('compositionend')),
            1500,
          );
        },
      ],
    ],
    readout: (box) =>
      box.eventLog
        .map((entry) => entry.type)
        .slice(-6)
        .join(' → ') || 'No events yet.',
  },
);
