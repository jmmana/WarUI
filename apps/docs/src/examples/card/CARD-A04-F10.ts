import { cardExample } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F10',
  title: 'Minimum and maximum card dimensions',
  expectedBehavior:
    'Resizing the frame never makes the card narrower than minWidth or wider than maxWidth; a height limit makes the body scroll.',
  controls: [
    {
      name: 'min-width',
      label: 'minWidth (px)',
      type: 'number',
      default: 240,
      min: 0,
      max: 600,
    },
    {
      name: 'max-width',
      label: 'maxWidth (px)',
      type: 'number',
      default: 400,
      min: 0,
      max: 900,
    },
    {
      name: 'max-height',
      label: 'maxHeight (px, 0 = none)',
      type: 'number',
      default: 0,
      min: 0,
      max: 600,
    },
    {
      name: 'frame',
      label: 'Container width (px)',
      type: 'number',
      default: 520,
      min: 100,
      max: 900,
    },
  ],
  attributes: { heading: 'Flexible card' },
  markup:
    '<p>This card lives in a container that can be resized, yet it stays between its limits. Content that does not fit a height limit scrolls inside the body. Content that does not fit a height limit scrolls inside the body.</p>',
  apply(card, values) {
    card.setAttribute('min-width', String(values['min-width']));
    card.setAttribute('max-width', String(values['max-width']));
    if (Number(values['max-height']) > 0)
      card.setAttribute('max-height', String(values['max-height']));
  },
  group(card, values) {
    const frame = card.ownerDocument.createElement('div');
    frame.style.cssText = `width:${values.frame}px;max-width:none;overflow:auto;border:1px dashed gray;padding:4px`;
    frame.append(card);
    return frame;
  },
});
