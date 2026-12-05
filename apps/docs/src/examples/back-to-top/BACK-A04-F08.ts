import { backToTopDemo, backToTopExample, backToTopSource, actionButton } from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A04-F08',
    title: 'Reset on route change',
    description: 'Reset visibility and position after a client-side route change.',
    expectedBehavior: 'Scroll the panel, then use Simulate route change.',
    controls: [],
    render(target) {
      const { root, button } = backToTopDemo(target.ownerDocument, [['threshold', '40'], ['reset-on-route', 'true']]);
      const route = actionButton(target.ownerDocument, 'Simulate route change', () => button.notifyRouteChange());
      root.append(route);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['reset-on-route', 'true']]),
);
