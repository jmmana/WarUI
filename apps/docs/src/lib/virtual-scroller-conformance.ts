/** A rule the audit found broken, named like the axe-core rule it mirrors. */
export interface VirtualScrollerViolation {
  id: string;
  message: string;
}

const itemRoleOf: Record<string, string> = {
  list: 'listitem',
  listbox: 'option',
  grid: 'row',
  feed: 'article',
};

/**
 * Checks the markup of one scroller against the rules that matter for its
 * role presets. It is a small stand-in for axe-core, run by the docs page and
 * by the tests, and it names each broken rule with the axe rule id.
 */
export function virtualScrollerAudit(
  root: ShadowRoot,
): VirtualScrollerViolation[] {
  const found: VirtualScrollerViolation[] = [];
  const add = (id: string, message: string) => found.push({ id, message });
  const view = root.querySelector<HTMLElement>('.viewport');
  if (!view) return [{ id: 'region', message: 'no scroller container' }];
  const role = view.getAttribute('role') ?? '';
  const named = (el: HTMLElement) =>
    !!el.getAttribute('aria-label')?.trim() ||
    !!el.getAttribute('aria-labelledby');
  if (['list', 'listbox', 'grid', 'feed'].includes(role) && !named(view))
    add('aria-input-field-name', `the ${role} has no accessible name`);
  for (const attr of [
    'aria-activedescendant',
    'aria-labelledby',
    'aria-describedby',
  ]) {
    const ids = (view.getAttribute(attr) ?? '').split(/\s+/u).filter(Boolean);
    // aria-labelledby and aria-describedby may point at the page outside the shadow root.
    if (attr === 'aria-activedescendant')
      for (const id of ids)
        if (!root.getElementById(id))
          add(
            'aria-valid-attr-value',
            `${attr} points at a missing id "${id}"`,
          );
  }
  if (view.hasAttribute('aria-setsize'))
    add('aria-allowed-attr', 'the container must not carry aria-setsize');
  const rows = [...root.querySelectorAll<HTMLElement>('.item:not(.cell)')];
  const expected = itemRoleOf[role];
  for (const row of rows) {
    const own = row.getAttribute('role');
    if (expected && own !== expected && own !== 'presentation')
      add(
        'aria-required-children',
        `a ${own} row inside a ${role}; expected ${expected}`,
      );
    if (role === 'grid' && own === 'row') {
      if (row.hasAttribute('aria-setsize') || row.hasAttribute('aria-posinset'))
        add('aria-allowed-attr', 'grid rows use aria-rowindex, not posinset');
      if (!row.hasAttribute('aria-rowindex'))
        add('aria-required-attr', 'a grid row has no aria-rowindex');
    } else if (own !== 'presentation') {
      const size = Number(row.getAttribute('aria-setsize'));
      const at = Number(row.getAttribute('aria-posinset'));
      if (
        !row.hasAttribute('aria-setsize') ||
        !row.hasAttribute('aria-posinset')
      )
        add('aria-required-attr', 'a row has no setsize or posinset');
      else if (size > 0 && at > size)
        add(
          'aria-valid-attr-value',
          `position ${at} is above the size ${size}`,
        );
    }
    if (
      row.getAttribute('aria-hidden') === 'true' &&
      row.getAttribute('tabindex') === '0'
    )
      add('aria-hidden-focus', 'a hidden row is in the Tab order');
  }
  const spacer = root.querySelector('.sizer');
  if (spacer && spacer.getAttribute('role') !== 'presentation')
    add('aria-allowed-role', 'the spacer must not have a role');
  const tabs = [view, ...rows].filter(
    (n) => n.getAttribute('tabindex') === '0',
  );
  if (rows.length && tabs.length !== 1)
    add('tabindex', `${tabs.length} elements are in the Tab order, expected 1`);
  return found;
}

/** One row of the conformance table: a success criterion and how it is met. */
export interface VirtualScrollerCriterion {
  id: string;
  name: string;
  level: 'A' | 'AA';
  status: 'pass' | 'not-applicable' | 'consumer-responsibility';
  method: 'automated' | 'manual' | 'review';
}

const row = (
  id: string,
  name: string,
  level: 'A' | 'AA',
  status: VirtualScrollerCriterion['status'],
  method: VirtualScrollerCriterion['method'],
): VirtualScrollerCriterion => ({ id, name, level, status, method });

/** Every WCAG 2.2 A and AA criterion and what the scroller says about it. */
export const virtualScrollerConformance: VirtualScrollerCriterion[] = [
  row('1.1.1', 'Non-text Content', 'A', 'consumer-responsibility', 'review'),
  row('1.2.1', 'Audio-only and Video-only', 'A', 'not-applicable', 'review'),
  row('1.2.2', 'Captions (Prerecorded)', 'A', 'not-applicable', 'review'),
  row(
    '1.2.3',
    'Audio Description or Media Alternative',
    'A',
    'not-applicable',
    'review',
  ),
  row('1.2.4', 'Captions (Live)', 'AA', 'not-applicable', 'review'),
  row(
    '1.2.5',
    'Audio Description (Prerecorded)',
    'AA',
    'not-applicable',
    'review',
  ),
  row('1.3.1', 'Info and Relationships', 'A', 'pass', 'automated'),
  row('1.3.2', 'Meaningful Sequence', 'A', 'pass', 'manual'),
  row(
    '1.3.3',
    'Sensory Characteristics',
    'A',
    'consumer-responsibility',
    'review',
  ),
  row('1.3.4', 'Orientation', 'AA', 'pass', 'review'),
  row('1.3.5', 'Identify Input Purpose', 'AA', 'not-applicable', 'review'),
  row('1.4.1', 'Use of Color', 'A', 'pass', 'automated'),
  row('1.4.2', 'Audio Control', 'A', 'not-applicable', 'review'),
  row('1.4.3', 'Contrast (Minimum)', 'AA', 'consumer-responsibility', 'review'),
  row('1.4.4', 'Resize Text', 'AA', 'pass', 'manual'),
  row('1.4.5', 'Images of Text', 'AA', 'not-applicable', 'review'),
  row('1.4.10', 'Reflow', 'AA', 'pass', 'manual'),
  row('1.4.11', 'Non-text Contrast', 'AA', 'pass', 'manual'),
  row('1.4.12', 'Text Spacing', 'AA', 'pass', 'manual'),
  row('1.4.13', 'Content on Hover or Focus', 'AA', 'not-applicable', 'review'),
  row('2.1.1', 'Keyboard', 'A', 'pass', 'automated'),
  row('2.1.2', 'No Keyboard Trap', 'A', 'pass', 'automated'),
  row('2.1.4', 'Character Key Shortcuts', 'A', 'pass', 'automated'),
  row('2.2.1', 'Timing Adjustable', 'A', 'not-applicable', 'review'),
  row('2.2.2', 'Pause, Stop, Hide', 'A', 'pass', 'automated'),
  row('2.3.1', 'Three Flashes or Below Threshold', 'A', 'pass', 'review'),
  row('2.4.1', 'Bypass Blocks', 'A', 'consumer-responsibility', 'review'),
  row('2.4.2', 'Page Titled', 'A', 'consumer-responsibility', 'review'),
  row('2.4.3', 'Focus Order', 'A', 'pass', 'automated'),
  row(
    '2.4.4',
    'Link Purpose (In Context)',
    'A',
    'consumer-responsibility',
    'review',
  ),
  row('2.4.5', 'Multiple Ways', 'AA', 'consumer-responsibility', 'review'),
  row('2.4.6', 'Headings and Labels', 'AA', 'pass', 'automated'),
  row('2.4.7', 'Focus Visible', 'AA', 'pass', 'automated'),
  row('2.4.11', 'Focus Not Obscured (Minimum)', 'AA', 'pass', 'automated'),
  row('2.5.1', 'Pointer Gestures', 'A', 'pass', 'automated'),
  row('2.5.2', 'Pointer Cancellation', 'A', 'pass', 'manual'),
  row('2.5.3', 'Label in Name', 'A', 'pass', 'review'),
  row('2.5.4', 'Motion Actuation', 'A', 'not-applicable', 'review'),
  row('2.5.7', 'Dragging Movements', 'AA', 'pass', 'automated'),
  row('2.5.8', 'Target Size (Minimum)', 'AA', 'pass', 'automated'),
  row('3.1.1', 'Language of Page', 'A', 'consumer-responsibility', 'review'),
  row('3.1.2', 'Language of Parts', 'AA', 'pass', 'review'),
  row('3.2.1', 'On Focus', 'A', 'pass', 'automated'),
  row('3.2.2', 'On Input', 'A', 'pass', 'review'),
  row(
    '3.2.3',
    'Consistent Navigation',
    'AA',
    'consumer-responsibility',
    'review',
  ),
  row('3.2.4', 'Consistent Identification', 'AA', 'pass', 'review'),
  row('3.2.6', 'Consistent Help', 'A', 'consumer-responsibility', 'review'),
  row('3.3.1', 'Error Identification', 'A', 'pass', 'automated'),
  row('3.3.2', 'Labels or Instructions', 'A', 'pass', 'automated'),
  row('3.3.3', 'Error Suggestion', 'AA', 'pass', 'automated'),
  row(
    '3.3.4',
    'Error Prevention (Legal, Financial, Data)',
    'AA',
    'consumer-responsibility',
    'review',
  ),
  row('3.3.7', 'Redundant Entry', 'A', 'not-applicable', 'review'),
  row(
    '3.3.8',
    'Accessible Authentication (Minimum)',
    'AA',
    'not-applicable',
    'review',
  ),
  row('4.1.2', 'Name, Role, Value', 'A', 'pass', 'automated'),
  row('4.1.3', 'Status Messages', 'AA', 'pass', 'automated'),
];

/** Screen reader and browser pairs the manual test script covers. */
export const virtualScrollerManualMatrix: string[] = [
  'NVDA + Firefox',
  'NVDA + Chrome',
  'JAWS + Chrome',
  'VoiceOver + Safari (macOS)',
  'VoiceOver + Safari (iOS)',
  'TalkBack + Chrome',
];
