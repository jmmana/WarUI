import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F04',
    title: 'Programmatic group value synchronization',
    description:
      'setGroupValue() and setGroupValues() update every button in one batch and fire one war-group-change.',
    expectedBehavior: 'The preset buttons drive the whole group.',
    controls: [check('exclusive', 'Exclusive', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const g = toggleGroup(doc, [
        ...(v.exclusive ? ([['exclusive', true]] as const) : []),
      ]) as HTMLElement & Record<string, unknown>;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'No changes yet';
      g.addEventListener('war-group-change', (e) => {
        const d = (e as CustomEvent<{ values: string[]; source: string }>)
          .detail;
        log.textContent = `Selected: ${d.values.join(', ') || 'none'} (${d.source})`;
      });
      for (const name of ['left', 'center', 'right']) {
        const preset = doc.createElement('button');
        preset.textContent = `Set ${name}`;
        preset.addEventListener('click', () =>
          (g as unknown as { setGroupValue(v: string): void }).setGroupValue(
            name,
          ),
        );
        target.append(preset);
      }
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, [['exclusive', true]]),
);
