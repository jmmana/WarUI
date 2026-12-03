import {
  check,
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  logEvents,
} from '../../lib/chip-example.js';

const fruits = [
  'Apple',
  'Apricot',
  'Banana',
  'Blueberry',
  'Cherry',
  'Grape',
  'Lemon',
  'Mango',
];

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F05',
    title: 'Autocomplete suggestions',
    description:
      'The suggestions property takes a list or a function of the typed text (it may return a promise and receives an AbortSignal). The input is a combobox: ArrowUp/Down move through the options, Enter picks one, Escape closes. Only the latest request is shown, so slow responses never overwrite newer ones; an empty result says "No matches".',
    expectedBehavior:
      'Type "ap" to see Apple and Apricot; with Slow source the list shows "Loading suggestions" first. Pick with the arrows and Enter.',
    controls: [check('slow', 'Slow async source')],
    render(target, { slow }) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Fruit'],
        ['placeholder', 'Start typing a fruit'],
      ]);
      Object.assign(el, {
        suggestions: slow
          ? (query: string, signal: AbortSignal) =>
              new Promise<string[]>((resolve) => {
                const timer = setTimeout(
                  () =>
                    resolve(
                      fruits.filter((f) =>
                        f.toLowerCase().includes(query.toLowerCase()),
                      ),
                    ),
                  700,
                );
                signal.addEventListener('abort', () => clearTimeout(timer));
              })
          : fruits,
      });
      target.append(el);
      logEvents(target, el, ['war-change']);
    },
  },
  (frame) =>
    chipInputSourceWith(
      frame,
      [['label', 'Fruit']],
      "suggestions = ['Apple', 'Apricot', 'Banana']",
    ),
);
