import {
  reliabilityExample,
  native,
  panel,
} from '../../lib/collapse-reliability-example.js';
import { choice } from '../../lib/element-example.js';

export default reliabilityExample(
  'COLL-A09-F12',
  'Visual regression and diagnostics',
  'Pick a reference state and theme. The gallery shows every state and the local panel lists timings.',
  [
    choice('state', 'State', 'all', [
      'all',
      'closed',
      'open',
      'disabled',
      'loading',
      'invalid',
      'tone-danger',
      'compact',
      'long-label',
    ]),
    choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
  ],
  async (target, { state, theme }) => {
    const { collapseReferenceStates, formatDiagnostics } =
      await import('@warlockcode/warui/components/collapse/reliability');
    const doc = target.ownerDocument;
    const gallery = doc.createElement('div');
    target.append(gallery);
    let first: Awaited<ReturnType<typeof native>> | undefined;
    for (const reference of collapseReferenceStates) {
      if (state !== 'all' && reference.id !== state) continue;
      const view = await native(gallery);
      for (const [name, value] of Object.entries(reference.props)) {
        if (value === true) view.setAttribute(name, '');
        else view.setAttribute(name, String(value));
      }
      view.setAttribute('theme', String(theme));
      view.diagnose = true;
      first ??= view;
    }
    const output = panel(target, 'Diagnostics');
    await first?.updateComplete;
    output.value = first
      ? formatDiagnostics(first.diagnostics())
      : 'No state selected';
  },
  '<war-collapse label="Details" diagnose></war-collapse>\n<script>console.log(document.querySelector("war-collapse").diagnostics());</script>',
);
