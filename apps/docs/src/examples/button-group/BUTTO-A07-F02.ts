import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F02',
    title: 'Translatable strings',
    description:
      'All built-in WarButtonGroup strings (empty message, overflow label, clear selection, confirm/undo prompts) come from the locale catalog and can be overridden via messages or WarButtonGroup.setMessages().',
    expectedBehavior:
      'Switch between English, Spanish and a custom catalog override to update the built-in empty message and trigger labels.',
    controls: [choice('lang', 'Language', 'es', ['en', 'es', 'custom'])],
    render(target, { lang }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Toolbar'],
        ['locale', lang === 'es' ? 'es-ES' : 'en-US'],
      ]) as HTMLElement & { messages?: Record<string, unknown> };
      if (lang === 'custom') {
        group.messages = { buttonGroupEmpty: 'Aucune action configurée' };
      }
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      target.append(group, out);
      void Promise.resolve().then(() => {
        const empty = group.shadowRoot?.querySelector('[part="empty"]');
        out.textContent = `Empty message: "${empty?.textContent ?? ''}"`;
      });
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Toolbar'],
      ['locale', 'es-ES'],
    ]),
);
