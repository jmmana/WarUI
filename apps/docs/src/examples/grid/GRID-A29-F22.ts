import {
  applyGridSecurityPreset,
  runSecurityCheck,
  type GridSecurityConfig,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const { options, overrides } = applyGridSecurityPreset('strict', userOptions);
const { findings } = runSecurityCheck(userOptions, { preset: 'strict' });`;

export default {
  featureId: 'GRID-A29-F22',
  title: 'Security hardening preset and self-check',
  description:
    'The strict preset enables every hardened default. runSecurityCheck lists options that weaken security, with stable IDs.',
  expectedBehavior:
    'Risky options add findings with severity, explanation and a docs link. Strict clears them; an explicit override shows a weakened notice.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'securityPreset',
      type: "'default' | 'strict'",
      description: 'Selects the preset applied under user options.',
    },
    {
      kind: 'Method',
      name: 'applyGridSecurityPreset',
      description: 'Merges user options over a preset and lists overrides.',
    },
    {
      kind: 'Method',
      name: 'runSecurityCheck',
      description: 'Returns deterministic findings for a configuration.',
    },
    {
      kind: 'Property',
      name: 'securityCheck.findings',
      description: 'Findings with id, severity, option, message and docs.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host) {
    const doc = host.ownerDocument;
    const demo = mountGridDemo(host, { height: 260 });
    let preset: 'default' | 'strict' = 'default';
    const flags = {
      html: false,
      guardOff: false,
      regex: false,
      persist: false,
      override: false,
    };
    const status = demo.output('Check result', '', 'Self-check');
    const notice = doc.createElement('p');
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Security findings');
    demo.box('Self-check').append(notice, list);
    const reset = () => {
      status.value = '';
      notice.textContent = '';
      list.replaceChildren();
    };
    demo.select(
      'Preset',
      [
        ['default', 'Default'],
        ['strict', 'Strict'],
      ],
      (value) => {
        preset = value === 'strict' ? 'strict' : 'default';
        reset();
      },
    );
    const labels: Record<keyof typeof flags, string> = {
      html: 'HTML without sanitizer',
      guardOff: 'Formula guard off',
      regex: 'Regex without limits',
      persist: 'Persist filter values',
      override: 'Explicit override (user wins over the preset)',
    };
    for (const name of Object.keys(labels) as (keyof typeof flags)[])
      demo.toggle(labels[name], false, (on) => {
        flags[name] = on;
        reset();
      });

    demo.button(
      'Run check',
      () => {
        const risky: GridSecurityConfig = {
          ...(flags.html
            ? { columns: [{ field: 'notes', renderMode: 'html' }] }
            : {}),
          ...(flags.guardOff ? { formulaGuard: 'off' } : {}),
          ...(flags.regex ? { filter: { mode: 'regex' } } : {}),
          ...(flags.persist
            ? {
                persistence: { enabled: true, include: { filterValues: true } },
              }
            : {}),
        } as GridSecurityConfig;
        // Under strict the preset wins unless the developer explicitly overrides it.
        const config: GridSecurityConfig =
          preset === 'strict' && !flags.override
            ? applyGridSecurityPreset('strict', {}).options
            : risky;
        const result = runSecurityCheck(config, { preset });
        list.replaceChildren();
        for (const f of result.findings) {
          const li = doc.createElement('li');
          const sev = doc.createElement('strong');
          sev.textContent = `${f.severity}`;
          const text = doc.createElement('span');
          text.textContent = ` ${f.id} ${f.option}: ${f.message} `;
          const a = doc.createElement('a');
          a.href = f.docs;
          a.textContent = `Docs for ${f.id}`;
          li.append(sev, text, a);
          list.append(li);
        }
        const n = result.findings.length;
        status.value = `${n} ${n === 1 ? 'finding' : 'findings'}`;
        notice.textContent = result.findings.some((f) => f.kind === 'weakened')
          ? 'Weakened: explicit options override the strict preset.'
          : '';
      },
      { primary: true },
    );
  },
} satisfies Example;
