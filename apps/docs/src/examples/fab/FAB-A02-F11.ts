import {
  check,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F11',
    title: 'Controlled open state',
    description:
      'With controlled the host owns open: clicks, Escape and the backdrop only fire a cancelable war-open-change request, and the dial follows the open you set. Setting open yourself never fires an event, so there are no loops.',
    expectedBehavior:
      'While the open switch is off, clicking the FAB requests opening but nothing changes until you turn it on.',
    controls: [check('open', 'Open (host state)', false)],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['controlled', true],
        ...(values.open ? ([['open', true]] as [string, true][]) : []),
      ];
      mountDial(target, attributes);
    },
  },
  (frame) =>
    dialSource(frame, [
      ['controlled', true],
      ['open', true],
    ]),
);
