import {
  chip,
  chipExample,
  chipSource,
  choice,
  logEvents,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F08',
    title: 'Locale switching at run time',
    description:
      'Changing locale at runtime updates direction, translations and number formatting without losing selection state, emitting war-localechange once per effective change.',
    expectedBehavior:
      'Select the chip, then click the locale buttons to switch language and direction while preserving selected state.',
    controls: [
      choice('initial', 'Initial locale', 'en-US', ['en-US', 'es-ES', 'ar-EG']),
    ],
    render(target, { initial }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Notifications'],
        ['variant', 'filter'],
        ['selected', true],
        ['count', '1200'],
        ['count-max', '9999'],
        ['locale', String(initial)],
      ]);
      const bar = doc.createElement('div');
      bar.style.display = 'flex';
      bar.style.gap = 'var(--war-space-sm)';
      bar.style.marginBlockStart = 'var(--war-space-sm)';
      for (const loc of ['en-US', 'es-ES', 'ar-EG']) {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = loc;
        b.addEventListener('click', () => el.setAttribute('locale', loc));
        bar.append(b);
      }
      target.append(row(doc, el), bar);
      logEvents(target, el, ['war-localechange']);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Notifications'],
      ['variant', 'filter'],
      ['selected', true],
      ['count', '1200'],
      ['locale', 'es-ES'],
    ]),
);
