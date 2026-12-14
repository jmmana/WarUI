import { choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A13-F18',
  title: 'Playground with shareable state',
  description: 'Encode a toast into a link and export code or a test.',
  expectedBehavior:
    'The state round-trips through a versioned URL-safe string; code and test skeletons are generated.',
  controls: [
    text('message', 'Message', 'Saved'),
    choice('type', 'Type', 'success', [
      'neutral',
      'info',
      'success',
      'warning',
      'error',
    ]),
    text('duration', 'Duration', '4000'),
  ],
  code: "const link = encodePlayground({ message: 'Saved', type: 'success' });",
  run({ toast, button, log, values }) {
    button('Encode, decode and export', async () => {
      const {
        encodePlayground,
        decodePlayground,
        playgroundToCode,
        playgroundToTest,
      } = await import('@warlockcode/warui');
      const config = {
        message: String(values.message),
        type: String(values.type),
        duration: Number(values.duration),
      };
      const link = encodePlayground(config);
      log(`state=${link}`);
      log(`decoded: ${JSON.stringify(decodePlayground(link))}`);
      log(playgroundToCode(config));
      log(playgroundToTest(config));
      toast(config.message, { type: config.type, duration: config.duration });
    });
  },
});
