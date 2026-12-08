import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F16',
  'Server-side errors injection',
  'A pretend server rejects one region; the message clears when you change it.',
  {
    attributes: [['label', 'Region']],
    options: ['eu-west', 'us-east', 'ap-south'],
    props: { validateOn: 'change' },
    events: ['war-change'],
    actions: {
      'send to server': (el) => {
        el.externalErrors =
          el.getValue() === 'eu-west' ? ['eu-west is full'] : [];
        el.reportValidity();
      },
      'keep errors on change': (el) => (el.keepExternalErrors = true),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
