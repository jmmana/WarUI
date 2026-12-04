import {
  choice,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
export default tooltipExample(
  {
    featureId: 'TOOL-A02-F07',
    title: 'Virtual and multi-target anchors',
    description:
      'Anchor to a point, rectangle, live range or several elements.',
    expectedBehavior:
      'Choose an anchor mode. Move the targets to see the range and combined bounds update.',
    controls: [
      choice('anchor', 'Anchor type', 'Multiple targets', [
        'Point',
        'Rectangle',
        'Text range',
        'Multiple targets',
      ]),
    ],
    render(target, { anchor }) {
      const { doc, stage, button, tip } = demo(target);
      const first = button('First target'),
        second = button('Second target');
      stage.append(first, second);
      const range = doc.createRange();
      range.selectNodeContents(first);
      const rect = second.getBoundingClientRect();
      const virtualAnchor =
        anchor === 'Point'
          ? { x: rect.x + 10, y: rect.y }
          : anchor === 'Rectangle'
            ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
            : anchor === 'Text range'
              ? range
              : [first, second];
      tip(null, {
        target: first,
        trigger: 'manual',
        open: true,
        content: 'Virtual anchor',
        virtualAnchor,
      });
      let moved = false;
      stage.append(
        button('Move targets', () => {
          moved = !moved;
          first.style.transform = second.style.transform = moved
            ? 'translateY(24px)'
            : '';
        }),
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>First target</button>', [
      ['trigger', 'manual'],
      ['content', 'Virtual anchor'],
    ]) +
    (frame === 'html'
      ? '\n<script type="module">\n  const hint = document.querySelector("war-tooltip");\n  hint.virtualAnchor = {x:120,y:240,width:90,height:24};\n  hint.open = true;\n</script>'
      : ''),
);
