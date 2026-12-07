import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F06',
    title: 'Group-wide disabled and read-only',
    description:
      'Setting disabled or read-only on the group applies it to every button and restores them afterwards.',
    expectedBehavior: 'Toggling the checkboxes locks all buttons.',
    controls: [
      check('disabled', 'Disabled', true),
      check('read-only', 'Read only', false),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const g = toggleGroup(doc, [
        ...(v.disabled ? ([['disabled', true]] as const) : []),
        ...(v['read-only'] ? ([['read-only', true]] as const) : []),
      ]) as HTMLElement & Record<string, unknown>;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'No changes yet';
      g.addEventListener('war-group-change', (e) => {
        const d = (e as CustomEvent<{ values: string[]; source: string }>)
          .detail;
        log.textContent = `Selected: ${d.values.join(', ') || 'none'} (${d.source})`;
      });
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, [['disabled', true]]),
);
