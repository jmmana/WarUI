import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F12', {
  title: 'Submission and result handling',
  text: 'The group locks while saving and rolls back when saving fails.',
  props: {
    value: 'free',
    saveChoice: (value) =>
      new Promise<void>((resolve, reject) => {
        setTimeout(() => {
          if (value === 'business') reject(new Error('Payment required'));
          else resolve();
        }, 800);
      }),
  },
  setup({ watch }) {
    watch('war-error');
  },
});
