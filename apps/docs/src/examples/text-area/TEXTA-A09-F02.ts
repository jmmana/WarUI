import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F02',
    title: 'Translatable strings',
    description:
      'Replaces built-in labels, placeholders, validation messages, and toolbar announcements via `messages` and `setMessages()` with English fallbacks.',
    expectedBehavior:
      'Switching the language updates built-in toolbar labels, validation messages, and word counts.',
    controls: [choice('locale', 'Language', 'es', ['en', 'es', 'fr'])],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Message'],
        ['locale', String(locale)],
        ['required', true],
        ['show-words', true],
        ['history-controls', true],
        ['value', 'Hello WarUI'],
      ]) as HTMLElement & {
        setMessages?: (entries: Record<string, string>) => void;
      };
      if (locale === 'fr') {
        el.setMessages?.({
          textAreaField: 'Zone de texte',
          textAreaUndo: 'Annuler',
          textAreaRedo: 'Rétablir',
          textAreaRequired: 'Ce champ est obligatoire',
        });
      }
      const status = readout(doc, `Active catalog language: ${String(locale)}`);
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Message'],
      ['locale', 'es'],
      ['show-words', true],
      ['history-controls', true],
    ]),
);
