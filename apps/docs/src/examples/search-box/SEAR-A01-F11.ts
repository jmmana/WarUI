import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A01-F11',
  'Voice and dictation input',
  'A microphone appears where speech recognition exists; this demo also offers a simulated recogniser.',
  {
    attributes: [
      ['label', 'Dictate'],
      ['voice', true],
    ],
    actions: [
      [
        'Use a simulated recogniser',
        (box) => {
          box.recognizer = () => {
            const fake = {
              lang: '',
              onresult: null as ((event: unknown) => void) | null,
              onerror: null as ((event: unknown) => void) | null,
              onend: null as (() => void) | null,
              start() {
                setTimeout(() => {
                  fake.onresult?.({
                    results: [[{ transcript: 'red running shoes' }]],
                  });
                  fake.onend?.();
                }, 800);
              },
              stop() {},
            };
            return fake;
          };
        },
      ],
    ],
    readout: (box) => `value: ${box.value || '(empty)'}`,
    script:
      'searchBox.recognizer = () => new webkitSpeechRecognition(); // optional override',
  },
);
