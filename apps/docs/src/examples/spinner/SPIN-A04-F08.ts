import {
  action,
  card,
  check,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A04-F08',
    title: 'Imperative global service',
    description:
      'The typed `warSpinnerService` shows and hides a named spinner from anywhere, such as a route guard, without a component reference. Calls made before the spinner mounts are remembered.',
    expectedBehavior:
      'The shared spinner follows `show()` and `hide()` calls; unknown names return false.',
    controls: [check('visible', 'Visible', false)],
    async render(target, { visible }) {
      const { warSpinnerService } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const spinner = liveSpinner(doc, [
        ['label', 'Navigating'],
        ['name', 'page'],
        ['active', 'false'],
      ]);
      target.append(
        card(
          doc,
          spinner,
          action(doc, 'service.show("page")', () => void warSpinnerService.show('page')),
          action(doc, 'service.hide("page")', () => void warSpinnerService.hide('page')),
        ),
      );
      if (visible) warSpinnerService.show('page');
      else warSpinnerService.hide('page');
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Navigating'],
      ['name', 'page'],
    ]),
);
