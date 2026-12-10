import {
  extraExample,
  mount,
  status,
  button,
  sampleMessages,
} from '../../lib/chat-extras-example.js';

void [button, sampleMessages, status, mount];

export default extraExample({
  featureId: "CHAT-A05-F09",
  title: "Slash commands and mentions",
  description: "Typing / or @ at the start of a word opens a filtered menu. Arrow keys move, Enter or Tab picks; the host replaces the typed range.",
  expectedBehavior: "Typing /s lists matching commands; Enter inserts the choice.",
  tag: "war-chat-menu",
  attributes: [] as const,
  render(target, values) {
    void values;
    const field = target.ownerDocument.createElement('input');
    field.setAttribute('aria-label', 'Message');
    const menu = mount<HTMLElement & { text: string; caret: number; handleKey(k: string): boolean }>(target, 'war-chat-menu', {
      commands: [{ id: 'sum', label: 'summarize', description: 'Summarize the page' }, { id: 'search', label: 'search' }],
      mentions: [{ id: 'ana', label: 'Ana' }, { id: 'luis', label: 'Luis' }],
    });
    const sync = () => { menu.text = field.value; menu.caret = field.selectionStart ?? field.value.length; };
    field.addEventListener('input', sync);
    field.addEventListener('keydown', (e) => { if (menu.handleKey(e.key)) e.preventDefault(); });
    menu.addEventListener('war-chat-menu-select', (e) => {
      const d = (e as CustomEvent<{ item: { label: string }; start: number; end: number }>).detail;
      field.value = field.value.slice(0, d.start) + d.item.label + ' ' + field.value.slice(d.end);
      sync();
    });
    target.prepend(field);
  },
});
