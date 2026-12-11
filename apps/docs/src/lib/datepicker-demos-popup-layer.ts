import type { Feature } from './datetime-feature.js';

const popup = { display: 'popup', defaultValue: '2024-03-15' };

export const popupLayerDemos: Record<string, Feature> = {
  'DATE-A03-F14': {
    title: 'Pointer arrow indicator',
    behaviour:
      'Open the popup: a small arrow on its edge points at the field and follows the final placement.',
    props: { ...popup, showArrow: true, arrowSize: 10 },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
  'DATE-A03-F17': {
    title: 'Fit to available space',
    behaviour:
      'The popup height is capped at 260px: taller content scrolls inside instead of overflowing the screen.',
    props: { ...popup, maxPopupHeight: 260 },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
  'DATE-A03-F19': {
    title: 'Custom position anchor',
    behaviour:
      'The popup aligns to the wide box with id "cell" instead of the small field.',
    props: { ...popup, positionTarget: '#cell' },
    setup: (h) => {
      const cell = h.doc.createElement('div');
      cell.id = 'cell';
      cell.textContent = 'Grid cell (anchor)';
      h.el.before(cell);
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A03-F20': {
    title: 'Z-index and layering',
    behaviour:
      'The popup takes the z-index you set (here 2000), so it renders above a sticky header.',
    props: { ...popup, zIndex: 2000 },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
  'DATE-A03-F22': {
    title: 'Resize handling',
    behaviour:
      'With resize-behavior="close" an open popup closes when the window is resized; "reposition" keeps it open and moves it.',
    props: { ...popup, resizeBehavior: 'close' },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
  'DATE-A03-F24': {
    title: 'Optional backdrop',
    behaviour:
      'A dimmed backdrop appears behind the popup; clicking it closes the popup unless closeOnBackdropClick is false.',
    props: { ...popup, backdrop: true },
    setup: (h) => h.button('Open', () => h.el.show()),
  },
};
