import {
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A01-F10',
    title: 'Uppercase and case handling',
    description: 'Normalise case and refuse ambiguous characters.',
    expectedBehavior: 'Normalise case and refuse ambiguous characters.',
    controls: [choice('case', 'Case', 'upper', ['preserve', 'upper', 'lower'])],
    render(target, values) {
      const attributes: readonly Attribute[] = [
        ['type', 'alphanumeric'],
        ['case', String(values.case)],
        ['exclude', '0O1Il'],
      ];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    pinInputSource(frame, '', [
      ['type', 'alphanumeric'],
      [frame === 'html' ? 'case' : 'letter-case', 'upper'],
      ['exclude', '0O1Il'],
    ]),
);
