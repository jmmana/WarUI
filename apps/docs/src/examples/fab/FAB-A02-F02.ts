import {
  choice,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F02',
    title: 'Direction of expansion',
    description:
      'dial-direction expands the actions up, down, left, right, to the start or end of the line (RTL aware) or automatically towards the side with more room.',
    expectedBehavior:
      'Changing the direction moves the actions to that side of the FAB; arrow keys follow the same axis.',
    controls: [
      choice('dial-direction', 'Direction', 'up', [
        'up',
        'down',
        'left',
        'right',
        'start',
        'end',
        'auto',
      ]),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['dial-direction', String(values['dial-direction'])],
        ['open', true],
      ];
      mountDial(target, attributes);
    },
  },
  (frame) => dialSource(frame, [['dial-direction', 'down']]),
);
