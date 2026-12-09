import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F04',
  'Auto-save and recovery',
  'persist-key keeps a draft that a new pad restores.',
  {
    attributes: [['persist-key', 'war-demo-draft']],
    setup: ({ s, button, make }) => {
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
      });
      button('Simulate reload', () => {
        const again = make({ 'persist-key': 'war-demo-draft' });
        again.label = 'Restored';
      });
      button('Forget', () => s.clear());
    },
    code: "button('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Simulate reload', () => { const again = make({ 'persist-key': 'war-demo-draft' }); again.label = 'Restored'; });\nbutton('Forget', () => s.clear());",
  },
);
