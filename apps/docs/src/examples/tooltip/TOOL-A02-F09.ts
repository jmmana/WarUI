import {
  choice,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F09',
    title: 'Avoid overlay collisions',
    description:
      'Give later tips room beside older tips and protected content.',
    expectedBehavior:
      'Show both hints. Avoid mode moves the newer hint away from the first hint and the notice when space allows.',
    controls: [
      choice('stacking', 'Stacking', 'avoid', [
        'allow',
        'avoid',
        'close-oldest',
      ]),
    ],
    render(target, { stacking }) {
      const { doc, stage, button, tip } = demo(target);
      const notice = doc.createElement('span');
      notice.textContent = 'Important notice';
      notice.style.cssText =
        'position:absolute;inset-inline-start:2rem;inset-block-start:0;padding:.3rem;border:1px solid currentColor';
      stage.style.cssText += ';position:relative;padding-top:3rem';
      stage.append(notice);
      const options = {
        stacking:
          stacking === 'allow'
            ? 'allow'
            : stacking === 'close-oldest'
              ? 'close-oldest'
              : 'avoid',
        avoid: [notice],
        trigger: 'click',
      } as const;
      const first = tip(button('First hint target'), {
        ...options,
        content: 'A longer hint about the first item',
        open: true,
      });
      const second = tip(button('Second hint target'), {
        ...options,
        content: 'A longer hint about the next item',
      });
      stage.append(
        button('Show both hints', () => {
          first.show();
          second.show();
        }),
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Second hint target</button>', [
      ['stacking', 'avoid'],
      ['content', 'A longer hint about the next item'],
    ]),
);
