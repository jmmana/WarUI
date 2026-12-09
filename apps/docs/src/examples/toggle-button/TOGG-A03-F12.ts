import {
  check,
  toggleGroup,
  toggleGroupExample,
  toggleGroupSource,
} from '../../lib/toggle-button-example.js';

export default toggleGroupExample(
  {
    featureId: 'TOGG-A03-F12',
    title: 'Dynamic child addition and removal',
    description:
      'Buttons added or removed at runtime join or leave the group without breaking exclusivity or queries.',
    expectedBehavior: 'Add and remove buttons while selecting.',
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
      const add = doc.createElement('button');
      add.textContent = 'Add button';
      let n = 0;
      add.addEventListener('click', () => {
        const b = doc.createElement('war-toggle-button');
        b.setAttribute('value', `extra${++n}`);
        b.textContent = `Extra ${n}`;
        g.append(b);
      });
      const remove = doc.createElement('button');
      remove.textContent = 'Remove last';
      remove.addEventListener('click', () => g.lastElementChild?.remove());
      target.append(add, remove);
      target.append(g, log);
    },
  },
  (frame) => toggleGroupSource(frame, [['exclusive', true]]),
);
