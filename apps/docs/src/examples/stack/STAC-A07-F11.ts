import {
  apply,
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

const LABELS: Record<string, string> = {
  en: 'Notification channels',
  es: 'Canales de notificación',
  ar: 'قنوات الإشعارات',
};

export default stackExample(
  {
    featureId: 'STAC-A07-F11',
    title: 'Localized aria-label for groups and lists',
    description:
      'aria-role (group, list, region) with a localized aria-label or aria-labelledby names the stack for screen readers in the active language.',
    expectedBehavior:
      'The role and the accessible name update with the locale and the direction.',
    controls: [
      choice('locale', 'Locale', 'es', ['en', 'es', 'ar']),
      choice('aria-role', 'Role', 'group', ['none', 'group', 'list']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const locale = String(values.locale ?? 'es');
      const element = stack(doc, [['gap', 'sm']], 3, ['Email', 'SMS', 'Push']);
      element.setAttribute('aria-label', LABELS[locale] ?? LABELS.en!);
      element.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
      apply(element, values, ['locale', 'aria-role']);
      const info = readout(doc);
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element, info));
      const { role, label } = element.getAccessibility();
      info.textContent = `role=${role ?? 'none'} name="${label ?? ''}"`;
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['aria-role', 'group'],
      ['aria-label', 'Canales de notificación'],
      ['locale', 'es'],
    ]),
);
