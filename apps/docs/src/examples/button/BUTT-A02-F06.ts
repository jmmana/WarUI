import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F06',
    title: 'Proportional icon and spinner scaling',
    description:
      'Start icons, end icons, and the loading spinner scale proportionally with size or via iconSize override without altering button height when loading toggles.',
    expectedBehavior:
      'Icons and spinner resize with size. Setting iconSize overrides only the icons/spinner, and toggling loading preserves button width and height.',
    controls: [
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      check('loading', 'Loading', false),
      {
        name: 'iconSize',
        label: 'iconSize override (empty for auto)',
        type: 'text',
        default: '',
      },
    ],
    render(target, { size, loading, iconSize }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.flexWrap = 'wrap';
      row.style.gap = 'var(--war-space-sm)';
      row.style.alignItems = 'center';

      for (const s of ['xs', 'sm', 'md', 'lg', 'xl'] as const) {
        const el = button(doc, s.toUpperCase(), [
          ['size', s],
          ['start-icon', 'plus'],
        ]);
        const end = doc.createElement('span');
        end.slot = 'end';
        end.textContent = '›';
        end.setAttribute('aria-hidden', 'true');
        el.append(end);
        row.append(el);
      }

      const preview = button(doc, 'Preview action', [
        ['size', String(size)],
        ['start-icon', 'check'],
      ]);
      const end = doc.createElement('span');
      end.slot = 'end';
      end.textContent = '›';
      end.setAttribute('aria-hidden', 'true');
      preview.append(end);
      if (loading) preview.setAttribute('loading', '');
      if (String(iconSize).trim())
        preview.setAttribute('icon-size', String(iconSize).trim());

      target.append(row, preview);
    },
  },
  (frame) =>
    buttonSource(frame, 'Save changes', [
      ['size', 'lg'],
      ['start-icon', 'check'],
      ['icon-size', '24px'],
    ]),
);
