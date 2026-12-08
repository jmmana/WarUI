import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F12',
  'Null and empty string',
  'Both show the placeholder.',
  {
    actions: {
      "Set ''": (e) => {
        e.value = '';
      },
      'Set null': (e) => {
        e.value = null;
      },
      'Set apple': (e) => {
        e.value = 'apple';
      },
    },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
