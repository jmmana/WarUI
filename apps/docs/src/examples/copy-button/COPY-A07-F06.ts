import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F06',
    title: 'Numbering systems and digits',
    description:
      'Displays copy counters and formatted numbers using native numbering systems (Arabic-Indic, Devanagari, Latin) and normalizes mixed digits in inputs while keeping underlying JS numbers plain.',
    expectedBehavior:
      'Switch numbering system and click Copy multiple times to watch the counter render in native digits while numericValue stays a plain number.',
    controls: [
      choice('system', 'Numbering system', 'arab', ['latn', 'arab', 'deva']),
    ],
    render(target, { system }) {
      const sys = String(system);
      const locale =
        sys === 'arab' ? 'ar-EG' : sys === 'deva' ? 'hi-IN' : 'en-US';
      const el = copyButton(target, 'Copy amount', [
        ['locale', locale],
        ['numbering-system', sys],
        ['numeric-value', '١٢34'],
        ['show-count', true],
      ]) as HTMLElement & {
        numericValue?: number;
        formattedValue?: string;
      };
      const info = target.ownerDocument.createElement('p');
      void Promise.resolve().then(() => {
        info.textContent = `Display: ${el.formattedValue ?? ''} | Plain numericValue: ${String(el.numericValue)}`;
      });
      target.append(info);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy amount', [
      ['locale', 'ar-EG'],
      ['numbering-system', 'arab'],
      ['numeric-value', '1234'],
      ['show-count', true],
    ]),
);
