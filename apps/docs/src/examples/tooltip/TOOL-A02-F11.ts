import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F11',
    title: 'Update on scroll and resize',
    description: 'Track the anchor while the hint is visible.',
    expectedBehavior:
      'Scroll to move the hint. Disable automatic updates and use Refresh position to reposition it explicitly.',
    controls: [check('auto', 'Automatic position updates', true)],
    render(target, { auto }) {
      const { doc, stage, button, tip } = demo(target);
      const scroller = doc.createElement('section');
      scroller.style.cssText =
        'height:9rem;overflow:auto;width:14rem;max-width:100%;border:1px solid currentColor';
      const content = doc.createElement('div');
      content.style.cssText = 'height:16rem;padding:3rem 1rem 1rem';
      scroller.append(content);
      stage.append(scroller);
      const hint = tip(
        button('Scrolling row'),
        {
          content: 'This hint follows the row',
          open: true,
          autoUpdate: auto === true,
        },
        content,
      );
      stage.append(
        button('Refresh position', () => {
          hint.refreshPosition();
        }),
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Scrolling row</button>', [
      ['content', 'This hint follows the row'],
      ['open', true],
    ]),
);
