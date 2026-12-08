import type { WarBackToTop } from '@warlockcode/warui';
import {
  backToTop,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Provides designed states for empty, loading, partial and invalid inputs with customisable guidance text and polite announcements.',
    expectedBehavior:
      'Switch between states; each renders its designed state message and updates health.',
    controls: [
      choice('state', 'Data state', 'ready', [
        'ready',
        'empty',
        'loading',
        'partial',
        'invalid',
      ]),
    ],
    async render(target, { state }) {
      const doc = target.ownerDocument;
      const attrs: [string, string][] = [
        ['mode', 'inline'],
        ['visible', 'true'],
      ];
      if (state === 'empty') attrs.push(['empty-message', 'No scroll target configured']);
      if (state === 'loading') attrs.push(['loading', '']);
      if (state === 'partial') attrs.push(['partial', '']);
      if (state === 'invalid') {
        attrs.push(['invalid', ''], ['invalid-message', 'Invalid scroll offset; check settings.']);
      }
      const el = backToTop(doc, '', attrs) as WarBackToTop;
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      target.append(el, status);
      await el.updateComplete;
      status.textContent = `health: ${el.health}`;
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['empty-message', 'No scroll target configured'],
    ]),
);
