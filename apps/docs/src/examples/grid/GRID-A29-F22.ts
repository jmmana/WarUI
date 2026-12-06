import {
  applyGridSecurityPreset,
  runSecurityCheck,
  type GridSecurityConfig,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const { options, overrides } = applyGridSecurityPreset('strict', userOptions);
const { findings } = runSecurityCheck(userOptions, { preset: 'strict' });`;

export default {
  featureId: 'GRID-A29-F22',
  title: 'Security hardening preset and self-check',
  description:
    'The strict preset enables every hardened default. runSecurityCheck lists options that weaken security, with stable IDs.',
  expectedBehavior:
    'Risky options add findings with severity, explanation and a docs link. Strict clears them; an explicit override shows a weakened notice.',
  controls: [
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      default: 'default',
      options: [
        { label: 'Default', value: 'default' },
        { label: 'Strict', value: 'strict' },
      ],
    },
    {
      name: 'html',
      label: 'HTML without sanitizer',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'guardOff',
      label: 'Formula guard off',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'regex',
      label: 'Regex without limits',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'persist',
      label: 'Persist filter values',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'override',
      label: 'Explicit override (user wins over the preset)',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(host, values) {
    const doc = host.ownerDocument;
    const preset = values.preset === 'strict' ? 'strict' : 'default';
    const risky: GridSecurityConfig = {
      ...(values.html
        ? { columns: [{ field: 'notes', renderMode: 'html' }] }
        : {}),
      ...(values.guardOff ? { formulaGuard: 'off' } : {}),
      ...(values.regex ? { filter: { mode: 'regex' } } : {}),
      ...(values.persist
        ? { persistence: { enabled: true, include: { filterValues: true } } }
        : {}),
    } as GridSecurityConfig;
    // Under strict the preset wins unless the developer explicitly overrides it.
    const config: GridSecurityConfig =
      preset === 'strict' && !values.override
        ? applyGridSecurityPreset('strict', {}).options
        : risky;

    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Run check';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const notice = doc.createElement('p');
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Security findings');

    button.addEventListener('click', () => {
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
      status.textContent = `${n} ${n === 1 ? 'finding' : 'findings'}`;
      const weakened = result.findings.some((f) => f.kind === 'weakened');
      notice.textContent = weakened
        ? 'Weakened: explicit options override the strict preset.'
        : '';
    });
    host.append(button, status, notice, list);
  },
} satisfies Example;
