export const warEmptyStateTokens = {
  background: '--war-empty-state-background',
  color: '--war-empty-state-color',
  border: '--war-empty-state-border',
  padding: '--war-empty-state-padding',
  gap: '--war-empty-state-gap',
  radius: '--war-empty-state-radius',
  elevation: '--war-empty-state-elevation',
  illustrationColor: '--war-empty-state-illustration-color',
  fontSize: '--war-empty-state-font-size',
  fontWeight: '--war-empty-state-font-weight',
} as const;

export const presets = {
  'first-use': ['welcome', 'firstDescription', 'create', 'create'],
  'no-results': ['noResults', 'resultsDescription', 'clear', 'clear-filters'],
  completed: ['allDone', 'completedDescription', '', ''],
  error: ['error', 'errorDescription', 'retry', 'retry'],
  forbidden: [
    'access',
    'forbiddenDescription',
    'requestAccess',
    'request-access',
  ],
  offline: ['offline', 'offlineDescription', 'retry', 'retry'],
  'coming-soon': [
    'comingSoon',
    'subscribeDescription',
    'subscribe',
    'subscribe',
  ],
} as const;

export const warEmptyStateReferenceStates = [
  'empty',
  'loading',
  'partial',
  'invalid',
  'error',
  'no-results',
] as const;

export const images = {
  'no-data': 'M3 8h18v12H3z M7 8V4h10v4 M9 13h6',
  'no-results': 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M14 15l6 6',
  offline:
    'M3 8a15 15 0 0 1 18 0 M6 12a10 10 0 0 1 12 0 M9 16a5 5 0 0 1 6 0 M12 20h.01 M3 3l18 18',
} as const;

export const icons = {
  ...images,
  check: 'M4 12l5 5L20 6',
  error: 'M12 4L2 21h20z M12 10v4 M12 17h.01',
} as const;

export const keymap = Object.freeze({
  Tab: 'Move to the next control (Shift+Tab moves to the previous control)',
  Enter: 'Activate the focused button, link, or disclosure',
  Space: 'Activate the focused button or disclosure',
  Escape: 'Dismiss the tooltip when it is open',
});

export const keyboardAlternatives = Object.freeze({
  import:
    'Tab to Import files, then open the file chooser with Enter or Space. Choose files or cancel to return.',
  tooltip:
    'Tab to More information. Activate the button to toggle details, or press Escape to close.',
});

export const a11yControl =
  'button, a[href], input, summary, video[controls], [tabindex]';

/** Normalizes a document and returns the repaired document with a report. */
export const normalize = (value: string): string => value.replace(/\s+/g, ' ').trim();

/** Visible text of a node, skipping hidden elements unless they are referenced. */
export function readableText(node: Node, referenced = false): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof Element)) return '';
  if (
    !referenced &&
    (node.hasAttribute('hidden') || node.getAttribute('aria-hidden') === 'true')
  )
    return '';
  const label = node.getAttribute('aria-label');
  if (label?.trim()) return label;
  if (node instanceof HTMLImageElement) return node.alt;
  if (node instanceof HTMLSlotElement) {
    const assigned = node.assignedNodes();
    if (assigned.length)
      return assigned.map((item) => readableText(item, referenced)).join(' ');
  }
  return [...node.childNodes]
    .map((child) => readableText(child, referenced))
    .join(' ');
}

/** The value when it is a string, an empty string otherwise. */
export const text = (value: unknown): string =>
  typeof value === 'string' ? value : '';
