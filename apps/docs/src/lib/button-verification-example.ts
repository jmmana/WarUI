import type { WarButton } from '@warlockcode/warui';
import {
  warButtonCheckCoverage,
  warButtonMeasureTarget,
  warButtonSnapshotMatrix,
} from '../../../../packages/components/src/components/button/button-verification.js';
import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from './button-example.js';

export function warButtonVerificationExample(
  featureId: string,
  title: string,
  mode: 'snapshot' | 'theme' | 'touch' | 'browser' | 'coverage',
) {
  return buttonExample(
    {
      featureId,
      title,
      description:
        'Inspect reproducible verification scenarios. Unexecuted checks remain pending.',
      expectedBehavior:
        'Controls filter actual scenarios; missing browser, screenshot and coverage evidence is shown explicitly.',
      controls: [
        choice('theme', 'Theme', 'light', [
          'light',
          'dark',
          'high-contrast',
          'forced-colors',
        ]),
        choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
        choice('variant', 'Variant', 'solid', [
          'solid',
          'outline',
          'soft',
          'ghost',
          'link',
        ]),
        choice('browser', 'Browser', 'Chromium', [
          'Chromium',
          'Firefox',
          'WebKit',
          'Mobile Safari',
          'Mobile Chrome',
        ]),
      ],
      async render(target, values) {
        const doc = target.ownerDocument;
        const table = doc.createElement('table');
        const caption = doc.createElement('caption');
        caption.textContent = `${title}: pending evidence is not a passing result`;
        table.append(caption);
        const header = table.createTHead().insertRow();
        for (const text of ['Scenario', 'Result']) {
          const th = doc.createElement('th');
          th.scope = 'col';
          th.textContent = text;
          header.append(th);
        }
        const body = table.createTBody();
        const row = (name: string, result: string) => {
          const tr = body.insertRow();
          const th = doc.createElement('th');
          th.scope = 'row';
          th.textContent = name;
          tr.append(th);
          tr.insertCell().textContent = result;
          return tr;
        };
        if (mode === 'coverage') {
          for (const metric of warButtonCheckCoverage({}))
            row(
              metric.metric,
              `Required ≥ ${metric.threshold}%; measured: pending CI coverage artifact`,
            );
        } else if (mode === 'browser') {
          for (const suite of [
            'keyboard',
            'focus',
            'interaction',
            'snapshot',
            'long-press',
          ])
            row(
              `${String(values.browser)} / ${suite}`,
              'Pending browser run; support target: current and previous major version',
            );
        } else if (mode === 'touch') {
          const el = button(doc, 'Measure target', [
            ['size', String(values.size)],
            ['hit-area', 'aa'],
          ]) as unknown as WarButton;
          target.append(el);
          await el.updateComplete;
          const control =
            el.shadowRoot?.querySelector<HTMLElement>('[part=base]');
          if (control) {
            const measured = warButtonMeasureTarget(control);
            row(
              'Visual control bounds (CSS px)',
              `${measured.width} × ${measured.height}: ${measured.status}. Expanded pseudo-element requires browser hit testing.`,
            );
          }
          row(
            'Real touch, tap delay and hover stickiness',
            'Pending device run. Synthetic clicks cannot verify native touch timing.',
          );
        } else {
          for (const scenario of warButtonSnapshotMatrix().filter(
            (entry) =>
              entry.theme === values.theme &&
              entry.size === values.size &&
              (mode === 'snapshot' || entry.variant === values.variant),
          )) {
            const tr = row(scenario.id, 'Pending baseline capture');
            const cell = tr.insertCell();
            const el = button(doc, 'Save', [
              ['variant', scenario.variant],
              ['size', scenario.size],
              ['test-mode', true],
              ['forced-state', scenario.state],
            ]) as unknown as WarButton;
            if (scenario.state === 'loading') el.loading = true;
            if (scenario.state === 'disabled') el.disabled = true;
            if (scenario.theme !== 'forced-colors')
              el.setAttribute('theme', scenario.theme);
            cell.append(el);
          }
          row(
            'Forced colors',
            'Requires real forced-colors media emulation; selecting this filter does not emulate the operating system.',
          );
        }
        target.append(table);
        if (!target.querySelector('war-button'))
          target.append(button(doc, 'Save'));
      },
    },
    (frame) => buttonSource(frame, 'Save'),
  );
}
