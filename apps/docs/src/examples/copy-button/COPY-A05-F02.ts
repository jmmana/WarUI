import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F02',
    title: 'Keyboard map',
    description:
      'Publishes every supported keyboard shortcut in keymap and handles Enter, Space and Escape without conflicting with browser shortcuts.',
    expectedBehavior:
      'Focus the button and press Enter, Space or Escape (or select a key): the key log records each action and the key map lists them.',
    controls: [choice('key', 'Key', 'Enter', ['Enter', 'Space', 'Escape'])],
    render(target, state) {
      const doc = target.ownerDocument;
      const button = plainButton(target, 'Copy snippet', [
        ['value', 'pnpm test'],
        ['tooltip', 'Press Enter or Space to copy'],
      ]) as HTMLElement & {
        keymap?: readonly { key: string; action: string; description: string }[];
        updateComplete: Promise<boolean>;
      };
      const send = doc.createElement('button');
      send.type = 'button';
      send.textContent = `Send ${String(state.key)}`;
      send.style.marginInlineStart = '0.5rem';
      const log = stage(target, 'output', 'Press a key on the button.', 'display:block;margin-top:0.5rem');
      const list = doc.createElement('ul');
      target.append(send, log, list);

      void button.updateComplete.then(() => {
        list.replaceChildren();
        for (const entry of button.keymap ?? []) {
          const item = doc.createElement('li');
          item.textContent = `${entry.key === ' ' ? 'Space' : entry.key} (${entry.action}): ${entry.description}`;
          list.append(item);
        }
      });

      button.addEventListener('war-copy-button-key', (event) => {
        const detail = (event as CustomEvent<{ key: string; action: string }>)
          .detail;
        const keyName = detail.key === ' ' ? 'Space' : detail.key;
        log.textContent = `Key "${keyName}" -> ${detail.action}`;
      });

      send.addEventListener('click', () => {
        const key = state.key === 'Space' ? ' ' : String(state.key);
        const base = button.shadowRoot?.querySelector('[part=base]');
        base?.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
        );
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy snippet', [
      ['value', 'pnpm test'],
      ['tooltip', 'Press Enter or Space to copy'],
    ]),
);
