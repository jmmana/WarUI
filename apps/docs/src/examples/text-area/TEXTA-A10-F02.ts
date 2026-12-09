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
    featureId: 'TEXTA-A10-F02',
    title: 'React integration',
    description:
      'Generated `<WarTextArea />` wrapper supports controlled and uncontrolled modes, `onChange` callbacks, refs exposing imperative methods, and React StrictMode safety.',
    expectedBehavior:
      'Toggling controlled mode determines whether React state owns `value` via `onChange` or lets the element manage its own draft.',
    controls: [check('controlled', 'Controlled mode', true)],
    render(target, { controlled }) {
      const doc = target.ownerDocument;
      const isControlled = Boolean(controlled);
      let reactState = 'Dashboard summary';

      const el = textArea(doc, '', [
        ['label', 'React WarTextArea'],
        ['value', reactState],
        ...(isControlled ? ([['controlled', true]] as const) : []),
      ]) as HTMLElement & {
        value: string;
        controlled: boolean;
        focus: () => void;
        select: () => void;
      };

      const status = readout(
        doc,
        `controlled=${String(isControlled)} | state="${reactState}"`,
      );

      el.addEventListener('war-change', (e) => {
        const next = (e as CustomEvent<{ value: string }>).detail.value;
        if (isControlled) {
          reactState = next;
          el.value = reactState;
        } else {
          reactState = el.value;
        }
        status.textContent = `onChange -> state="${reactState}" (controlled=${String(isControlled)})`;
      });

      const bar = actions(doc, [
        {
          label: 'ref.focus()',
          onClick: () => el.focus(),
        },
        {
          label: 'ref.select()',
          onClick: () => {
            el.focus();
            el.select();
          },
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'React WarTextArea'],
      ['value', 'Dashboard summary'],
      ['controlled', true],
    ]),
);
