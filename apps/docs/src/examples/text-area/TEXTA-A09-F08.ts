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
    featureId: 'TEXTA-A09-F08',
    title: 'Locale switching at run time',
    description:
      'Switches language, layout direction, and number formatting live without losing editor value, dirty state, or focus, firing `war-text-area-localechange`.',
    expectedBehavior:
      'Switching locale updates texts, counter format, and direction while preserving user content and emitting a single event.',
    controls: [choice('locale', 'Locale', 'en', ['en', 'es', 'ar', 'de'])],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Live locale editor'],
        ['locale', String(locale)],
        ['value', 'User draft preserved across locale switches. '.repeat(25).trim()],
        ['show-count', true],
        ['show-words', true],
        ['history-controls', true],
      ]) as HTMLElement & { resolvedDirection?: string };
      const status = readout(doc);
      el.addEventListener('war-text-area-localechange', (e: Event) => {
        const detail = (e as CustomEvent<{ locale: string; direction: string }>).detail;
        status.textContent = `war-text-area-localechange: locale=${detail.locale}, direction=${detail.direction}`;
      });
      queueMicrotask(() => {
        if (!status.textContent) {
          status.textContent = `Active locale=${String(locale)}, direction=${el.resolvedDirection ?? 'ltr'}`;
        }
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Live locale editor'],
      ['locale', 'en'],
      ['show-count', true],
      ['show-words', true],
    ]),
);
