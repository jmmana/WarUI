import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F02',
    title: 'Toggle button with pressed state',
    description:
      'toggle keeps an active state exposed as aria-pressed and fires war-icon-button-toggle; controlled mode leaves the state to the host.',
    expectedBehavior:
      'Click toggles; with controlled on, the state only changes when the host sets active.',
    controls: [check('controlled', 'Controlled', false)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      const log = readout(doc, 'Not pressed');
      const btn = iconButton(doc, 'Favourite', [
        ['icon', 'star'],
        ['toggle', true],
        ...(v.controlled ? ([['controlled', true]] as const) : []),
      ]) as HTMLElement & { active: boolean };
      btn.addEventListener('war-icon-button-toggle', (e) => {
        const { active } = (e as CustomEvent<{ active: boolean }>).detail;
        log.textContent = `Requested: ${active}`;
        if (v.controlled) btn.active = active;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
