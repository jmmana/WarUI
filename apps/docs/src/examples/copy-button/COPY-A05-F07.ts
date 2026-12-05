import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Every pointer interaction (clicking, hovering to reveal or opening the tooltip, dismissing feedback) has a documented keyboard alternative.',
    expectedBehavior:
      'With pointer disabled, use Tab, Enter or Space, and Escape: all actions succeed without a mouse or touch.',
    controls: [toggle('pointerDisabled', 'Pointer disabled', true)],
    render(target, state) {
      const doc = target.ownerDocument;
      const zone = stage(
        target,
        'div',
        '',
        state.pointerDisabled ? 'pointer-events:none;opacity:0.95' : '',
      );
      const button = plainButton(zone, 'Copy SSH key', [
        ['value', 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5'],
        ['tooltip', 'Keyboard accessible tooltip'],
      ]) as HTMLElement & {
        keyboardAlternatives?: readonly {
          pointer: string;
          keys: readonly string[];
          label: string;
        }[];
        updateComplete: Promise<boolean>;
      };
      const status = stage(
        target,
        'output',
        state.pointerDisabled
          ? 'Pointer disabled: focus with Tab and press Enter or Space.'
          : 'Pointer enabled.',
        'display:block;margin-top:0.5rem',
      );
      const list = doc.createElement('ul');
      target.append(list);

      void button.updateComplete.then(() => {
        list.replaceChildren();
        for (const alt of button.keyboardAlternatives ?? []) {
          const item = doc.createElement('li');
          item.textContent = `${alt.pointer} -> ${alt.keys.join(' / ')}: ${alt.label}`;
          list.append(item);
        }
      });

      button.addEventListener('war-copy-success', () => {
        status.textContent = 'Copied via keyboard alternative.';
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy SSH key', [
      ['value', 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5'],
      ['tooltip', 'Keyboard accessible tooltip'],
    ]),
);
