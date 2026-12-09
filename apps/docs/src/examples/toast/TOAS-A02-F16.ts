import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A02-F16',
  title: 'Determinate task progress',
  description: 'Show real task progress from 0 to 100 inside the toast.',
  expectedBehavior:
    'The progress element fills up while the task runs; values over 100 are clamped.',
  code: "const t = toast('Uploading', { progressValue: 0, duration: 0 });\nt.update({ message: 'Uploading', progressValue: 60 });",
  run({ toast, button }) {
    button('Upload', () => {
      const t = toast('Uploading file', { progressValue: 0, duration: 0 });
      let value = 0;
      const timer = setInterval(() => {
        value += 20;
        t.update({ message: 'Uploading file', progressValue: value });
        if (value >= 100) {
          clearInterval(timer);
          t.update({
            message: 'Upload complete',
            type: 'success',
            progressValue: null,
            duration: 3000,
          });
        }
      }, 500);
    });
  },
});
