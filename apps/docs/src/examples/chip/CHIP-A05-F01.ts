import {
  check,
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

interface ChipA11yProps extends HTMLElement {
  accessibleName: string;
  accessibleDescription: string;
  updateComplete?: Promise<unknown>;
}

export default chipExample(
  {
    featureId: 'CHIP-A05-F01',
    title: 'Role and accessible name',
    description:
      'Gives the chip a semantic role and an accessible name from aria-labelledby, aria-label, or label, and links a description summarising its purpose, actions, and any referenced aria-describedby element.',
    expectedBehavior:
      'Toggling the label or changing the name source updates the live computed name and linked description readout.',
    controls: [
      check('hasLabel', 'Label', true),
      choice('source', 'Name source', 'label', [
        'label',
        'aria-label',
        'aria-labelledby',
      ]),
      choice('variant', 'Variant', 'input', ['default', 'filter', 'input']),
    ],
    render(target, { hasLabel, source, variant }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [['variant', String(variant)]];
      if (hasLabel) {
        if (source === 'aria-label') {
          attrs.push(
            ['label', 'Design'],
            ['aria-label', 'Design topic filter'],
          );
        } else if (source === 'aria-labelledby') {
          const ref = doc.createElement('span');
          ref.id = 'chip-a05-f01-heading';
          ref.textContent = 'Referenced topic: Accessibility';
          ref.style.fontSize = 'var(--war-font-size-sm)';
          target.append(ref);
          attrs.push(['label', 'Design'], ['aria-labelledby', ref.id]);
        } else {
          attrs.push(['label', 'Accessibility']);
        }
      }
      const help = doc.createElement('p');
      help.id = 'chip-a05-f01-help';
      help.style.margin = 'var(--war-space-xs) 0 0';
      help.style.fontSize = 'var(--war-font-size-sm)';
      help.textContent = 'Linked help: press Backspace to remove.';
      attrs.push(['aria-describedby', help.id]);

      const el = chip(doc, '', attrs) as ChipA11yProps;
      const nameOut = readout(doc, 'Computed name: ...');
      const descOut = readout(doc, 'Description: ...');
      target.append(row(doc, el), help, nameOut, descOut);
      void el.updateComplete?.then(() => {
        nameOut.textContent = `Computed name: ${el.accessibleName || '(none — reported in dev mode)'}`;
        descOut.textContent = `Description: ${el.accessibleDescription || '(none)'}`;
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['variant', 'input'],
      ['label', 'Accessibility'],
      ['aria-label', 'Accessibility tag'],
    ]),
);
