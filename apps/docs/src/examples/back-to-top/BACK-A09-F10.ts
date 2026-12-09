import type { WarBackToTop } from '@warlockcode/warui';
import {
  actionButton,
  backToTop,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Exposes stable data-testid identifiers on parts, a complete plain-object getState() snapshot and chronological eventLog that can be stripped in production builds.',
    expectedBehavior:
      'Trigger actions and inspect the updated state snapshot and event log.',
    controls: [],
    async render(target) {
      const doc = target.ownerDocument;
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
        ['label', 'Back to top'],
      ]) as WarBackToTop;
      const pre = doc.createElement('pre');
      pre.setAttribute('role', 'status');
      const refresh = () => {
        const state = el.getState();
        pre.textContent = JSON.stringify(
          {
            health: state.health,
            shown: state.shown,
            events: el.eventLog.map((e) => e.type),
          },
          null,
          2,
        );
      };
      const announceBtn = actionButton(doc, 'Record event', () => {
        el.announce('Returned to top');
        refresh();
      });
      target.append(el, announceBtn, pre);
      await el.updateComplete;
      refresh();
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
    ]),
);
