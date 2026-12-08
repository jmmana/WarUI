import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F12',
  'Testing utilities per framework',
  'setState, goTo and getState let a test arrange, act and assert.',
  {
    setup: ({ s, log, button }) => {
      button('Arrange', () => s.setState({ open: true, index: 1 }));
      button('Act', () => s.next());
      button('Assert', () =>
        log(
          `${s.getState().index === 2 ? 'pass' : 'fail'}: index ${s.getState().index}`,
        ),
      );
    },
    code: "button('Arrange', () => s.setState({ open: true, index: 1 }));\nbutton('Act', () => s.next());\nbutton('Assert', () => log(`${s.getState().index === 2 ? 'pass' : 'fail'}: index ${s.getState().index}`));",
  },
);
