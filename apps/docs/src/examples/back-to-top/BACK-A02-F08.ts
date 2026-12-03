import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F08',
    title: 'Scroll in nested containers',
    description: 'Return every scrolled container, not only the nearest one.',
    expectedBehavior:
      'With the option on, the inner panel and the scrolled outer area both return to the top, inner first.',
    controls: [check('ancestors', 'Scroll ancestors', true)],
    render(target, { ancestors }) {
      const doc = target.ownerDocument;
      const outer = doc.createElement('div');
      outer.style.cssText = 'block-size:18rem;overflow:auto;';
      const { root, panel, button } = backToTopDemo(doc, [['threshold', '40']]);
      const intro = doc.createElement('p');
      intro.textContent = 'Outer area';
      const more = doc.createElement('p');
      more.style.blockSize = '20rem';
      more.textContent = 'More outer content';
      outer.append(intro, root, more);
      if (ancestors === true) button.setAttribute('scroll-ancestors', '');
      target.append(outer);
      panel.scrollTop = 200;
      outer.scrollTop = 120;
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['scroll-ancestors', true],
    ]),
);
