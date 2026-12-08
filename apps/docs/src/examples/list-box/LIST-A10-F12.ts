import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F12',
  'Testing utilities per framework',
  'setState, select and getState let a test arrange, act and assert.',
  {
    attributes: [
      ['label', 'Under test'],
      ['data-testid', 'under-test'],
      ['multiple', true],
    ],
    setup: ({ s, log, button }) => {
      button('Arrange', () => s.setState({ value: ['apple'] }));
      button('Act', () => s.select('pear'));
      button('Assert', () =>
        log(
          `${s.getState().value.join() === 'apple,pear' ? 'pass' : 'fail'}: ${s.getState().value.join()}`,
        ),
      );
    },
    code: "button('Arrange', () => s.setState({ value: ['apple'] }));\nbutton('Act', () => s.select('pear'));\nbutton('Assert', () => log(`${s.getState().value.join() === 'apple,pear' ? 'pass' : 'fail'}: ${s.getState().value.join()}`));",
  },
);
