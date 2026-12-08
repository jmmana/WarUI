import { PICTURE, cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A04-F07',
  title: 'Lazy-loading media',
  expectedBehavior:
    'A pending image shows a placeholder and requests nothing until the card scrolls near the viewport. Eager cards load at once.',
  controls: [check('lazy-media', 'lazyMedia', true)],
  attributes: {
    heading: 'Below the fold',
    'media-ratio': '16/9',
    'media-src': PICTURE,
    'media-alt': 'Grey placeholder picture',
  },
  markup: '<p slot="body"><span data-status>Waiting for the media.</span></p>',
  apply(card, values) {
    if (values['lazy-media']) card.setAttribute('lazy-media', '');
    const status = (text: string): void => {
      const target = card.querySelector('[data-status]');
      if (target) target.textContent = text;
    };
    card.addEventListener('war-media-load', () => status('Media loaded.'));
    card.addEventListener('war-media-error', () =>
      status('Media failed to load.'),
    );
  },
  group(card) {
    const scroller = card.ownerDocument.createElement('div');
    scroller.style.cssText =
      'height:16rem;overflow:auto;border:1px dashed gray;padding:0.5rem';
    const spacer = card.ownerDocument.createElement('p');
    spacer.textContent = 'Scroll down to bring the card into view.';
    spacer.style.height = '30rem';
    scroller.append(spacer, card);
    return scroller;
  },
});
