import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F09',
    title: 'Route-change behaviour',
    description:
      'route-rule="close" hides the layer on popstate, hashchange and Navigation API changes (or the war-route-change event); "keep" leaves it open.',
    expectedBehavior: 'Change the hash: with close the layer hides.',
    controls: [choice('route-rule', 'Rule', 'close', ['close', 'keep'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['route-rule', String(v['route-rule'])],
      ]);
      const go = doc.createElement('button');
      go.textContent = 'Simulate route change';
      go.addEventListener('click', () =>
        doc.defaultView?.dispatchEvent(new Event('war-route-change')),
      );
      demo.stage.append(go);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['route-rule', 'close'],
    ]),
);
