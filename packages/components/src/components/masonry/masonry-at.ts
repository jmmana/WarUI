/**
 * Assistive-technology compatibility of WarMasonry (MSNRY-A05-F15).
 *
 * The component uses plain semantic HTML and ARIA only: a `list` with
 * `listitem` children, `aria-posinset` / `aria-setsize`, a roving tabindex and a
 * polite live region. It never branches on the browser or the screen reader, so
 * every combination gets the same markup.
 */

export interface WarMasonryAtTarget {
  readonly screenReader: string;
  readonly browser: string;
  readonly platform: string;
  /**
   * `declared`: a supported target the markup is written for. The repository
   * checks the DOM contract (see `auditMasonryAccessibility`); it does not run
   * the screen readers themselves.
   */
  readonly status: 'declared';
}

/** The support matrix the documentation and the live example state. */
export const masonryAtMatrix: readonly WarMasonryAtTarget[] = [
  {
    screenReader: 'NVDA',
    browser: 'Firefox',
    platform: 'Windows',
    status: 'declared',
  },
  {
    screenReader: 'NVDA',
    browser: 'Chrome',
    platform: 'Windows',
    status: 'declared',
  },
  {
    screenReader: 'JAWS',
    browser: 'Chrome',
    platform: 'Windows',
    status: 'declared',
  },
  {
    screenReader: 'VoiceOver',
    browser: 'Safari',
    platform: 'macOS',
    status: 'declared',
  },
  {
    screenReader: 'VoiceOver',
    browser: 'Safari',
    platform: 'iOS',
    status: 'declared',
  },
  {
    screenReader: 'TalkBack',
    browser: 'Chrome',
    platform: 'Android',
    status: 'declared',
  },
];

/** Differences that come from the screen readers, not from the component. */
export const masonryKnownDifferences: readonly string[] = [
  'Reading order is the DOM order. The visual column order differs, and no screen reader follows it.',
  'The wording of "item n of m" differs between screen readers; the values come from aria-posinset and aria-setsize.',
  'Touch screen readers (VoiceOver on iOS, TalkBack) move with swipe gestures instead of the arrow keys; the roving tabindex only applies to keyboards.',
  'Live-region announcements may be queued or dropped by a screen reader when it is already speaking.',
];

export interface WarMasonryAtFinding {
  rule: string;
  message: string;
}

const LIST_ITEM: Record<string, string> = {
  list: 'listitem',
  grid: 'gridcell',
  feed: 'article',
};

/** The parts of the element the audit reads. */
export interface WarMasonryAuditTarget extends HTMLElement {
  itemRole: string;
  keyboardNavigation: boolean;
  getAccessibilitySnapshot(): {
    key: string;
    role: string | null;
    position: number;
    count: number;
    tabindex: number;
  }[];
}

/**
 * Checks the accessibility contract that makes the markup behave the same for
 * every screen reader and browser: roles, names, positions, one tab stop and
 * no browser- or AT-specific workarounds. Returns the problems found.
 */
export function auditMasonryAccessibility(
  masonry: WarMasonryAuditTarget,
): WarMasonryAtFinding[] {
  const container = masonry.shadowRoot?.querySelector('.container');
  const containerRole = container?.getAttribute('role') ?? null;
  const snapshot = masonry.getAccessibilitySnapshot();
  return [
    ...getContainerFindings(container, containerRole),
    ...getItemFindings(masonry, snapshot, containerRole),
    ...getElementFindings(masonry, container),
    ...getTabStopFindings(masonry, snapshot),
  ];
}

/** Creates a finding list with the function that appends to it. */
function createFindings() {
  const findings: WarMasonryAtFinding[] = [];
  const add = (rule: string, message: string) =>
    findings.push({ rule, message });
  return { findings, add };
}

/** Findings about the container: it exists, has a list role and a name. */
function getContainerFindings(
  container: Element | null | undefined,
  containerRole: string | null,
): WarMasonryAtFinding[] {
  const { findings, add } = createFindings();
  if (!container) add('container', 'The container is not rendered.');
  else {
    if (!containerRole || !(containerRole in LIST_ITEM))
      add(
        'container-role',
        `The container role is "${containerRole}", not list, grid or feed.`,
      );
    if (
      !container.getAttribute('aria-label') &&
      !container.getAttribute('aria-labelledby')
    )
      add('container-name', 'The container has no accessible name.');
  }
  return findings;
}

/** Findings about the role and position of every item of the snapshot. */
function getItemFindings(
  masonry: WarMasonryAuditTarget,
  snapshot: ReturnType<WarMasonryAuditTarget['getAccessibilitySnapshot']>,
  containerRole: string | null,
): WarMasonryAtFinding[] {
  const { findings, add } = createFindings();
  const expected = LIST_ITEM[containerRole ?? ''];
  snapshot.forEach((item, index) => {
    const where = `item ${item.key}`;
    if (expected && item.role !== expected && item.role !== masonry.itemRole)
      add(
        'item-role',
        `${where} has role "${item.role}", expected "${expected}".`,
      );
    if (item.position !== index + 1 || item.count !== snapshot.length)
      add(
        'item-position',
        `${where} reports ${item.position} of ${item.count}, expected ${index + 1} of ${snapshot.length}.`,
      );
  });
  return findings;
}

/** Findings about hidden items, application roles and positive tab indexes. */
function getElementFindings(
  masonry: WarMasonryAuditTarget,
  container: Element | null | undefined,
): WarMasonryAtFinding[] {
  const { findings, add } = createFindings();
  const items = [...masonry.querySelectorAll<HTMLElement>('[aria-setsize]')];
  const roots = [masonry, ...(container ? [container as HTMLElement] : [])];
  for (const element of [...items, ...roots]) {
    if (
      element.getAttribute('aria-hidden') === 'true' &&
      items.includes(element)
    )
      add('aria-hidden', 'An item is hidden from assistive technology.');
    if (element.getAttribute('role') === 'application')
      add(
        'application-role',
        'role="application" switches screen readers to a different mode.',
      );
    if (element.tabIndex > 0)
      add(
        'positive-tabindex',
        'A positive tabindex breaks the reading and focus order.',
      );
  }
  return findings;
}

/** Finding when the roving tabindex leaves more or fewer than one tab stop. */
function getTabStopFindings(
  masonry: WarMasonryAuditTarget,
  snapshot: ReturnType<WarMasonryAuditTarget['getAccessibilitySnapshot']>,
): WarMasonryAtFinding[] {
  const { findings, add } = createFindings();
  const stops = snapshot.filter((item) => item.tabindex >= 0).length;
  if (masonry.keyboardNavigation && snapshot.length && stops !== 1)
    add(
      'roving-tabindex',
      `${stops} items are in the tab order, expected exactly one.`,
    );
  return findings;
}
