import {
  choice,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F06',
    title: 'Boundary and container',
    description: 'Choose a positioning boundary and a rendering layer.',
    expectedBehavior:
      'Card mode constrains the hint to its card and mounts the surface there. Viewport mode can extend past the card.',
    controls: [
      choice('limit', 'Boundary and layer', 'Card', ['Card', 'Viewport']),
    ],
    render(target, { limit }) {
      const { doc, stage, button, tip } = demo(target);
      const card = doc.createElement('section');
      card.id = 'tooltip-card';
      card.style.cssText =
        'overflow:hidden;transform:translateZ(0);width:16rem;height:9rem;border:1px solid currentColor;display:flex;align-items:center;padding:.5rem';
      stage.append(card);
      const boundary = limit === 'Card' ? card : 'viewport';
      tip(
        button('Card action'),
        {
          content: 'This hint can use the card or the viewport as its boundary',
          open: true,
          placement: 'left',
          boundary,
          container: boundary,
        },
        card,
      );
    },
  },
  (frame) =>
    '<section id="card">\n' +
    tooltipSource(frame, '<button>Card action</button>', [
      ['boundary', '#card'],
      ['container', '#card'],
      ['content', 'Card hint'],
    ]) +
    '\n</section>',
);
