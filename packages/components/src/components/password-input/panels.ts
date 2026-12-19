import { html } from 'lit';
import type { WarPasswordInputRule } from './strength.js';

export interface PasswordView {
  text(key: string, values?: Record<string, string | number>): string;
  ruleText(rule: WarPasswordInputRule): string;
  locale: string;
}

export function renderMeter(
  view: PasswordView,
  score: number,
  filled: boolean,
  style: 'bar' | 'segments' | 'text',
) {
  const level = filled ? view.text(`passwordLevel${score}`) : '';
  const label = view.text('passwordStrength', { level: level || '—' });
  return html`<div
    part="strength"
    data-testid="strength"
    role="meter"
    aria-label=${view.text('passwordStrength', { level: '' }).replace(/[:\s]+$/u, '')}
    aria-valuemin="0"
    aria-valuemax="4"
    aria-valuenow=${score}
    aria-valuetext=${label}
  >
    ${
      style === 'text'
        ? ''
        : html`<div class="meter" data-style=${style} data-score=${score}>
            ${[1, 2, 3, 4].map(
              (step) =>
                html`<i ?data-on=${filled && step <= Math.max(1, score)}></i>`,
            )}
          </div>`
    }
    <span part="strength-text">${label}</span>
  </div>`;
}

export function renderRules(
  view: PasswordView,
  rules: readonly WarPasswordInputRule[],
  order: 'policy' | 'alphabetical',
) {
  const rows = rules.map((rule) => ({ rule, text: view.ruleText(rule) }));
  if (order === 'alphabetical') {
    const collator = new Intl.Collator(view.locale);
    rows.sort((a, b) => collator.compare(a.text, b.text));
  }
  return html`<ul part="rules" aria-label=${view.text('passwordRules')}>
    ${rows.map(
      ({ rule, text }) =>
        html`<li data-rule=${rule.id} ?data-met=${rule.met}>
          <bdi
            >${view.text(rule.met ? 'passwordRuleMet' : 'passwordRuleUnmet', {
              rule: text,
            })}</bdi
          >
        </li>`,
    )}
  </ul>`;
}

const keys = [...'abcdefghijklmnopqrstuvwxyz0123456789!?@#$%&*-_'];

/** Moves the focus between the keyboard buttons with the arrow keys. */
function handleKeyboardMove(event: KeyboardEvent): void {
  const group = event.currentTarget as HTMLElement;
  const buttons = [...group.querySelectorAll('button')];
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step || at < 0) return;
  event.preventDefault();
  const next = buttons[(at + step + buttons.length) % buttons.length]!;
  buttons.forEach((button) => (button.tabIndex = button === next ? 0 : -1));
  next.focus();
}

export function renderKeyboard(
  view: PasswordView,
  shift: boolean,
  press: (key: string) => void,
) {
  const hold = (event: Event) => event.preventDefault();
  return html`<div
    class="keyboard"
    part="keyboard"
    dir="ltr"
    role="group"
    aria-label=${view.text('passwordKeyboard')}
    @keydown=${handleKeyboardMove}
  >
    <button
      type="button"
      tabindex="0"
      data-key="shift"
      aria-pressed=${shift}
      @pointerdown=${hold}
      @click=${() => press('shift')}
    >
      ${view.text('passwordShift')}
    </button>
    ${keys.map((key) => {
      const shown = shift ? key.toUpperCase() : key;
      return html`<button
        type="button"
        tabindex="-1"
        data-key=${key}
        @pointerdown=${hold}
        @click=${() => press(shown)}
      >
        ${shown}
      </button>`;
    })}
    <button
      type="button"
      tabindex="-1"
      data-key="backspace"
      @pointerdown=${hold}
      @click=${() => press('backspace')}
    >
      ${view.text('passwordBackspace')}
    </button>
  </div>`;
}
