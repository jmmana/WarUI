import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F12',
  'Signing from another device',
  'The host hook shows a code, the pad waits with a status and a cancel button, and the signature comes back when the other device is done.',
  {
    setup: ({ s, log, button }) => {
      let mode: 'finish' | 'stall' = 'finish';
      s.handoffTimeout = 4000;
      s.handoff = ({ offer, signal }) =>
        new Promise((resolve, reject) => {
          offer('K7-42');
          const timer = setTimeout(() => {
            if (mode === 'stall') return;
            resolve(
              JSON.stringify([
                {
                  color: '#111',
                  width: 3,
                  points: [
                    [60, 130],
                    [120, 40],
                    [180, 140],
                    [260, 70],
                    [340, 120],
                    [420, 90],
                  ].map(([x, y], i) => [x, y, 0.5, i * 16]),
                },
              ]),
            );
          }, 1200);
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new Error('stopped'));
          });
        });
      s.addEventListener('war-handoff', (event) =>
        log(
          `hand-off: ${(event as CustomEvent<{ state: string }>).detail.state}`,
        ),
      );
      button('Phone answers', () => {
        mode = 'finish';
      });
      button('Phone never answers', () => {
        mode = 'stall';
      });
    },
    code: "s.handoff = ({ id, offer, signal }) => new Promise((resolve) => {\n  offer('K7-42');                 // the link or code you created for the phone\n  onPhoneResult(id, resolve, signal);\n});\n// the pad shows a waiting status; await s.startHandoff() from your own button",
  },
);
