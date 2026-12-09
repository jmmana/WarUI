import {
  check,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from '../../lib/pin-input-example.js';

export default pinInputExample(
  {
    featureId: 'PINI-A04-F10',
    title: 'Events and details',
    description:
      'war-input fires on every edit, war-change on changes and war-complete when full.',
    expectedBehavior:
      'war-input fires on every edit, war-change on changes and war-complete when full.',
    controls: [],
    render(target, values) {
      const attributes: readonly Attribute[] = [['value', '12']];
      target.append(pinInput(target.ownerDocument, '', attributes));
    },
  },
  (frame) => pinInputSource(frame, '', []),
);
