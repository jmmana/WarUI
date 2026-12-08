import {
  buttonGroupExample,
  choice,
  logEvents,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Inbox', [['badge', '1200'], ['value', 'inbox']]],
  ['Sent', [['value', 'sent']]],
  ['Drafts', [['value', 'drafts']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F08',
    title: 'Locale switching at run time',
    description:
      'Changing locale at runtime updates direction, translations and badge number formatting while keeping selection state and firing war-localechange once per effective change.',
    expectedBehavior:
      'Select a button, then switch the locale to see texts, direction and badge formatting update while the selection stays.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'es-ES', 'ar-EG']),
    ],
    render(target, { locale }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Mailboxes'],
        ['mode', 'single'],
        ['default-value', 'inbox'],
        ['badge-max', '9999'],
        ['clearable', true],
        ['locale', String(locale)],
      ]);
      const bar = doc.createElement('div');
      bar.style.display = 'flex';
      bar.style.gap = 'var(--war-space-sm)';
      bar.style.marginBlockStart = 'var(--war-space-sm)';
      for (const next of ['en-US', 'es-ES', 'ar-EG']) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.textContent = `Switch to ${next}`;
        btn.addEventListener('click', () => group.setAttribute('locale', next));
        bar.append(btn);
      }
      target.append(group, bar);
      logEvents(doc, target, group, ['war-localechange', 'war-change']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Mailboxes'],
      ['mode', 'single'],
      ['default-value', 'inbox'],
      ['badge-max', '9999'],
      ['locale', 'es-ES'],
    ]),
);
