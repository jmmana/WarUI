import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F12',
    title: 'Pointer event propagation rules',
    description:
      'propagation="stop" keeps clicks and pointer-down on the layer from bubbling to the page; "pass" lets them through.',
    expectedBehavior: 'The log counts page clicks only with pass.',
    controls: [choice('propagation', 'Propagation', 'stop', ['stop', 'pass'])],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['propagation', String(v.propagation)],
      ]);
      const log = target.ownerDocument.createElement('output');
      let n = 0;
      demo.stage.addEventListener('click', () => {
        log.textContent = `Page clicks seen: ${++n}`;
      });
      target.append(log);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['propagation', 'stop'],
    ]),
);
