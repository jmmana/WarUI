import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A01-F10',
    title: 'Programmatic control',
    description:
      'Exposes typed methods to set value, focus, select, and scroll from code while marking events as programmatic.',
    expectedBehavior:
      'Clicking the buttons updates the text, moves focus, or selects all text and logs programmatic event details.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Scripted template'],
        ['placeholder', 'Use the buttons below'],
      ]) as HTMLElement & {
        setValue(value: string): void;
        focus(): void;
        select(): void;
      };
      const log = readout(doc, 'Last event: none');

      el.addEventListener('war-text-area-input', (event) => {
        const detail = (event as CustomEvent).detail;
        log.textContent = `input (programmatic: ${detail.programmatic}, source: ${detail.source})`;
      });

      target.append(
        stack(
          doc,
          el,
          actions(doc, [
            {
              label: 'Fill template',
              onClick: () => el.setValue('Quarterly update:\n- All milestones on track'),
            },
            { label: 'Focus', onClick: () => el.focus() },
            { label: 'Select all', onClick: () => el.select() },
          ]),
          log,
        ),
      );
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Scripted template'],
      ['placeholder', 'Use the buttons below'],
    ]),
);
