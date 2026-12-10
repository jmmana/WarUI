export type AnnouncePriority = 'polite' | 'assertive';

export interface LiveAnnouncerOptions {
  /** Milliseconds a message stays before the region is cleared. Defaults to 5000. */
  readonly clearAfter?: number;
  /** Accessible name of the regions. */
  readonly label?: string;
}

export interface LiveAnnouncer {
  announce(message: string, priority?: AnnouncePriority): void;
  /** Messages announced so far, newest last. */
  readonly history: readonly string[];
  dispose(): void;
}

/**
 * Two visually hidden live regions (polite and assertive) inside `container`. Announcing the same
 * text twice in a row still reaches screen readers because the text is re-inserted.
 */
export function createLiveAnnouncer(
  container: HTMLElement,
  options: LiveAnnouncerOptions = {},
): LiveAnnouncer {
  const doc = container.ownerDocument;
  const clearAfter = options.clearAfter ?? 5000;
  const make = (priority: AnnouncePriority) => {
    const region = doc.createElement('div');
    region.setAttribute('role', priority === 'assertive' ? 'alert' : 'status');
    region.setAttribute('aria-live', priority);
    region.setAttribute('aria-atomic', 'true');
    region.setAttribute(
      'aria-label',
      `${options.label ?? 'Grid'} ${priority} announcements`,
    );
    region.dataset.warAnnouncer = priority;
    region.className = 'war-visually-hidden';
    container.append(region);
    return region;
  };
  const regions = { polite: make('polite'), assertive: make('assertive') };
  const timers = new Map<AnnouncePriority, ReturnType<typeof setTimeout>>();
  const history: string[] = [];
  return {
    history,
    announce(message, priority = 'polite') {
      const text = message.trim();
      if (text === '') return;
      const region = regions[priority];
      const repeated = region.textContent === text;
      region.textContent = '';
      // A changed node is what triggers the announcement, so repeats get a trailing non-breaking space.
      region.textContent = repeated ? `${text}\u00a0` : text;
      history.push(text);
      clearTimeout(timers.get(priority));
      timers.set(
        priority,
        setTimeout(() => (region.textContent = ''), clearAfter),
      );
    },
    dispose() {
      for (const t of timers.values()) clearTimeout(t);
      regions.polite.remove();
      regions.assertive.remove();
    },
  };
}
