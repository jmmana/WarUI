import {
  button,
  buttonExample,
  buttonSource,
  check,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F11',
    title: 'Label truncation with ellipsis',
    description:
      'overflow="ellipsis" keeps labels on one line, fires war-button-overflow-change when truncation starts or stops, and exposes a hover/focus Escape-dismissible tooltip.',
    expectedBehavior:
      'Shrinking the container truncates the label with an ellipsis and logs an overflow event; widening removes it. Hovering or focusing shows the full label when truncateTooltip is enabled.',
    controls: [
      {
        name: 'containerWidth',
        label: 'Container width (px)',
        type: 'number',
        default: 180,
        min: 80,
        max: 360,
      },
      {
        name: 'labelText',
        label: 'Label text',
        type: 'text',
        default: 'Quarterly Financial Reports 2026 Archive',
      },
      check('truncateTooltip', 'Enable truncateTooltip', true),
    ],
    render(target, { containerWidth, labelText, truncateTooltip }) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.width = `${Number(containerWidth)}px`;
      box.style.maxWidth = '100%';

      const log = doc.createElement('div');
      log.style.marginTop = 'var(--war-space-sm)';
      log.style.fontSize = 'var(--war-font-size-xs)';
      log.textContent = 'Overflow log: waiting for measurement…';

      const el = button(
        doc,
        String(labelText || 'Quarterly Financial Reports 2026 Archive'),
        [
          ['overflow', 'ellipsis'],
          ['full-width', true],
          ['start-icon', 'info'],
        ],
      );
      if (truncateTooltip) el.setAttribute('truncate-tooltip', '');
      el.addEventListener('war-button-overflow-change', (event) => {
        const detail = (event as CustomEvent<{ truncated: boolean }>).detail;
        log.textContent = `war-button-overflow-change: truncated=${String(detail.truncated)}`;
      });

      box.append(el);
      target.append(box, log);
    },
  },
  (frame) =>
    buttonSource(frame, 'Quarterly Financial Reports 2026 Archive', [
      ['overflow', 'ellipsis'],
      ['truncate-tooltip', true],
    ]),
);
