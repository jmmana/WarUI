/**
 * Development warnings (development mode only): reports with `onDevWarning`
 * and `war-button-dev-warning`, and the content and misuse checks.
 */
import { devWarn } from '../../../base/dev-warn.js';
import type { WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent, isButtonDevelopment } from '../button-host.js';
import type { WarButton, WarButtonDevWarning } from '../war-button.js';

const EMITTED = new WeakMap<WarButton, Set<string>>();

/** Reports a warning; with a signature, once per button. */
export function emitWarning(
  host: WarButton,
  warning: WarButtonDevWarning,
  signature?: string,
): void {
  if (!isButtonDevelopment(host)) return;
  if (signature !== undefined) {
    let emitted = EMITTED.get(host);
    if (!emitted) EMITTED.set(host, (emitted = new Set()));
    if (emitted.has(signature)) return;
    emitted.add(signature);
  }
  devWarn('war-button', warning.message, true);
  host.onDevWarning?.(warning);
  emitButtonEvent(host, 'button-dev-warning', warning);
}

/** Emits a rule warning once per button, keyed by its code. */
function emitRuleWarning(
  host: WarButton,
  code: string,
  prop: string,
  message: string,
): void {
  emitWarning(host, { code, prop, value: '', suggestion: prop, message }, code);
}

/** Checks the dot, image, caret and slot rules that do not depend on the label. */
function emitContentRuleWarnings(host: WarButton, named: boolean): void {
  if (host.iconOnly && host.dot && !host.dotLabel)
    emitRuleWarning(
      host,
      'dot-missing-label',
      'dotLabel',
      'dot on an icon-only button requires dotLabel.',
    );
  if (host.imageSrc && !named && !host.imageAlt && !host.textContent?.trim())
    emitRuleWarning(
      host,
      'image-missing-name',
      'imageAlt',
      'image content without a label requires aria-label or imageAlt.',
    );
  if (host.caret && !host.hasPopup)
    emitRuleWarning(
      host,
      'caret-missing-popup',
      'hasPopup',
      'caret requires has-popup so the popup is announced.',
    );
  if (
    host.querySelector(
      '[slot] :is(a[href],button,input,select,textarea,[tabindex]), [slot]:is(a[href],button,input,select,textarea,[tabindex])',
    )
  )
    emitRuleWarning(
      host,
      'focusable-slot-content',
      'slot',
      'button slots must not contain focusable elements.',
    );
}

/** Checks the accessible name and slot content rules. */
export function emitContentWarnings(host: WarButton): void {
  const named = Boolean(
    host.label.trim() ||
      host.getAttribute('aria-label')?.trim() ||
      host.getAttribute('aria-labelledby')?.trim(),
  );
  if (host.iconOnly && !named && host.a11yWarnings)
    emitRuleWarning(
      host,
      'icon-only-missing-name',
      'aria-label',
      'icon-only buttons require an accessible name via label, aria-label or aria-labelledby.',
    );
  const spoken = (host.label || host.getAttribute('aria-label') || '')
    .trim()
    .toLowerCase();
  const visible = (host.textContent ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  if (!host.iconOnly && spoken && visible && !spoken.includes(visible))
    emitRuleWarning(
      host,
      'label-not-in-name',
      'aria-label',
      'the accessible name must contain the visible label (WCAG 2.5.3).',
    );
  emitContentRuleWarnings(host, named);
}

/** Checks props that have no effect in the current combination. */
export function emitMisuseWarnings(host: WarButton): void {
  const rules: [boolean, string, string, string][] = [
    [
      host.download !== undefined && !host.href,
      'download-without-href',
      'download',
      'download requires href; a <button> is rendered instead.',
    ],
    [
      Boolean(host.href) && host.type !== 'button',
      'link-with-type',
      'type',
      'type has no effect on a link.',
    ],
    [
      host.target !== undefined && !host.href,
      'target-without-href',
      'target',
      'target requires href.',
    ],
    [
      Boolean(host.href) && Boolean(host.formAction || host.formMethod),
      'form-override-on-link',
      'formAction',
      'form overrides have no effect on a link.',
    ],
    [
      host.asChild && host.children.length !== 1,
      'as-child-single-element',
      'asChild',
      'as-child expects exactly one element child.',
    ],
  ];
  for (const [broken, code, prop, text] of rules)
    if (broken)
      emitRuleWarning(
        host,
        code,
        prop,
        `${text} (${code}) https://ui.warlockcode.com/components/button#${code}`,
      );
}

/** Runs the content and misuse checks after every render. */
export function createController(host: WarButton): WarFeatureController {
  return {
    updated() {
      if (!isButtonDevelopment(host)) return;
      emitContentWarnings(host);
      emitMisuseWarnings(host);
    },
  };
}
