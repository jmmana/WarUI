import { PICTURE, cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F06',
  title: 'Responsive media hiding or replacement',
  expectedBehavior:
    'Below the threshold the media is replaced by a compact icon, and below the hide threshold it disappears. Drag the resize handle of the frame.',
  controls: [
    {
      name: 'media-replace-below',
      label: 'mediaReplaceBelow (px)',
      type: 'number',
      default: 420,
      min: 0,
      max: 800,
    },
    {
      name: 'media-hide-below',
      label: 'mediaHideBelow (px)',
      type: 'number',
      default: 240,
      min: 0,
      max: 800,
    },
    check('replacement', 'Provide a replacement', true),
  ],
  attributes: {
    heading: 'Trail shoes',
    subtitle: 'EUR 129',
    'media-ratio': '16/9',
    'media-src': PICTURE,
    'media-alt': 'Grey placeholder picture',
  },
  apply(card, values) {
    card.setAttribute(
      'media-replace-below',
      String(values['media-replace-below']),
    );
    card.setAttribute('media-hide-below', String(values['media-hide-below']));
    if (values.replacement) {
      const icon = card.ownerDocument.createElement('span');
      icon.slot = 'media-replacement';
      icon.textContent = '\u{1F45F}';
      icon.setAttribute('aria-label', 'Shoe');
      icon.setAttribute('role', 'img');
      icon.style.cssText = 'display:block;padding:0.5rem;font-size:2rem';
      card.append(icon);
    }
  },
  group(card) {
    const frame = card.ownerDocument.createElement('div');
    frame.style.cssText =
      'resize:horizontal;overflow:auto;width:480px;max-width:100%;min-width:140px;padding:4px';
    frame.append(card);
    return frame;
  },
});
