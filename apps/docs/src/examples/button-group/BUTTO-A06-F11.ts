import { ButtonGroupThemeProvider } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

const labels = ['Edit', 'Duplicate', 'Archive'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F11',
    title: 'Scoped theming and inheritance',
    description:
      'ThemeProvider and data-theme scope themes to page regions with nested overrides and portal inheritance.',
    expectedBehavior:
      'The inner group follows its nearest region theme and portalled content matches its owner.',
    controls: [
      choice('outer', 'Outer region', 'light', ['light', 'dark']),
      choice('inner', 'Inner card', 'dark', ['light', 'dark', 'high-contrast']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const outer = doc.createElement('div');
      outer.style.padding = '1rem';
      outer.style.borderRadius = '0.5rem';
      outer.style.background = 'var(--war-color-surface)';
      outer.style.color = 'var(--war-color-on-surface)';

      const inner = doc.createElement('div');
      inner.style.padding = '1rem';
      inner.style.marginBlockStart = '0.75rem';
      inner.style.borderRadius = '0.5rem';
      inner.style.background = 'var(--war-color-surface)';
      inner.style.color = 'var(--war-color-on-surface)';

      const outerTheme = (values.outer === 'dark' ? 'dark' : 'light') as
        | 'light'
        | 'dark';
      const innerTheme = String(values.inner ?? 'dark') as
        | 'light'
        | 'dark'
        | 'high-contrast';

      new ButtonGroupThemeProvider(outer, { theme: outerTheme });
      const innerProvider = new ButtonGroupThemeProvider(inner, {
        theme: innerTheme,
        tokens: { '--war-button-group-radius': '0.75rem' },
      });

      const outerGroup = groupOf(doc, labels, [
        ['label', `Outer (${outerTheme})`],
        ['mode', 'single'],
        ['value', 'Edit'],
      ]);
      const innerGroup = groupOf(doc, labels, [
        ['label', `Inner (${innerTheme})`],
        ['mode', 'single'],
        ['value', 'Edit'],
      ]);
      const portal = doc.createElement('div');
      portal.style.marginBlockStart = '0.5rem';
      portal.style.padding = '0.5rem';
      portal.style.borderRadius = '0.5rem';
      portal.style.background = 'var(--war-color-surface)';
      portal.style.color = 'var(--war-color-on-surface)';
      portal.textContent = 'Portalled mirror inherits inner theme: ';
      innerProvider.inheritTo(portal);
      const portalGroup = groupOf(doc, ['Confirm', 'Cancel'], [
        ['label', 'Portal actions'],
      ]);
      portal.append(portalGroup);

      inner.append(innerGroup);
      outer.append(outerGroup, inner);
      target.append(outer, portal);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'Scoped toolbar'],
      ['mode', 'single'],
      ['value', 'Edit'],
    ]),
);
