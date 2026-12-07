import {
  actions,
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F12',
    title: 'Focus and selection control',
    description:
      'Controls initial focus, select-on-focus, and caret/selection range while reporting selection changes and preserving the caret across updates.',
    expectedBehavior:
      'Focusing or selecting text updates the live selection readout with start, end, and selected text.',
    controls: [check('selectOnFocus', 'Select on focus', true)],
    render(target, { selectOnFocus }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | true][] = [
        ['label', 'Greeting template'],
        ['value', 'Hello team, here is today’s summary.'],
      ];
      if (selectOnFocus) attrs.push(['select-on-focus', true]);
      const el = textArea(doc, '', attrs) as HTMLElement & {
        focus(): void;
        setSelectionRange(start: number, end: number): void;
      };
      const status = readout(doc, 'Selection: 0..0');

      el.addEventListener('war-text-area-select', (event) => {
        const detail = (event as CustomEvent).detail;
        status.textContent = `Selection: ${detail.selectionStart}..${detail.selectionEnd} ("${detail.selectedText}")`;
      });

      target.append(
        stack(
          doc,
          el,
          actions(doc, [
            {
              label: 'Select first word',
              onClick: () => {
                el.focus();
                el.setSelectionRange(0, 5);
              },
            },
          ]),
          status,
        ),
      );
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Greeting template'],
      ['value', 'Hello team, here is today’s summary.'],
      ['select-on-focus', true],
    ]),
);
