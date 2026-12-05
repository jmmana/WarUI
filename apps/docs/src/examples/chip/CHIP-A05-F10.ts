import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

interface MotionChip extends HTMLElement {
  isMotionReduced: boolean;
  updateComplete?: Promise<unknown>;
}

export default chipExample(
  {
    featureId: 'CHIP-A05-F10',
    title: 'Reduced motion',
    description:
      'motion="auto|reduce|full" honours prefers-reduced-motion by default and provides a manual override. When reduced, transitions and removal animations turn off immediately while all states remain clear.',
    expectedBehavior:
      'Changing preference updates isMotionReduced; removing a chip with reduce skips the animation delay.',
    controls: [
      choice('preference', 'Motion preference', 'reduce', [
        'auto',
        'reduce',
        'full',
      ]),
    ],
    render(target, { preference }) {
      const doc = target.ownerDocument;
      const filterChip = chip(doc, '', [
        ['label', 'Toggle state'],
        ['variant', 'filter'],
        ['motion', String(preference)],
      ]) as MotionChip;
      const removableChip = chip(doc, '', [
        ['label', 'Remove me'],
        ['removable', true],
        ['motion', String(preference)],
      ]) as MotionChip;

      const info = readout(doc, 'isMotionReduced: ...');
      const container = row(doc, filterChip, removableChip);
      removableChip.addEventListener('war-removed', () => {
        info.textContent = `Removed with motion="${String(preference)}" (isMotionReduced=${filterChip.isMotionReduced}).`;
      });

      const restore = doc.createElement('button');
      restore.type = 'button';
      restore.textContent = 'Restore removable chip';
      restore.addEventListener('click', () => {
        if (!removableChip.isConnected) {
          removableChip.removeAttribute('data-removing');
          container.append(removableChip);
        }
      });

      target.append(container, restore, info);
      void filterChip.updateComplete?.then(() => {
        info.textContent = `motion="${String(preference)}" -> isMotionReduced=${filterChip.isMotionReduced}`;
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Reduced motion'],
      ['removable', true],
      ['motion', 'reduce'],
    ]),
);
