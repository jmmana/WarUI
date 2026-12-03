import {
  check,
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  logEvents,
} from '../../lib/chip-example.js';

const email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F08',
    title: 'Validation per chip',
    description:
      'The validator property receives each value and returns an error message (or nothing when valid); it may return a promise. Invalid chips stay in the list, get the invalid style, expose the message as tooltip and screen-reader text and are listed in war-validate. Messages are plain strings, so they can be translated.',
    expectedBehavior:
      'Enter "ada@example.test" (valid) and "not-an-email" (marked invalid with a message). With Async validation the mark appears after a short delay.',
    controls: [check('async', 'Async validation')],
    render(target, { async }) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Emails'],
        ['placeholder', 'name@example.com'],
        ['separators', ',;'],
        ['value', 'ada@example.test,broken'],
      ]);
      const problem = (value: string) =>
        email.test(value) ? undefined : `“${value}” is not an email address`;
      Object.assign(el, {
        validator: async
          ? (value: string) =>
              new Promise<string | undefined>((resolve) =>
                setTimeout(() => resolve(problem(value)), 400),
              )
          : problem,
      });
      target.append(el);
      logEvents(target, el, ['war-validate']);
    },
  },
  (frame) =>
    chipInputSourceWith(
      frame,
      [['label', 'Emails']],
      "validator = (value) => /^[^@\\s]+@[^@\\s]+$/.test(value) ? undefined : 'Not an email'",
    ),
);
