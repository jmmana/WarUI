import type { VirtualScrollerHost } from './virtual-scroller-host.js';

/** Executes say for WarVirtualScroller. */
export function handleSay(host: VirtualScrollerHost, key: string, fallback: string, values: Record<string, number>,): void {
  let text = host.messages?.[key] ?? fallback;
  for (const [name, value] of Object.entries(values))
    text = text.split(`{${name}}`).join(String(value));
  host.speak(text, 'minimal');
}

/** Executes speak for WarVirtualScroller. */
export function handleSpeak(host: VirtualScrollerHost, message: string, level: 'minimal' | 'normal' | 'verbose' = 'normal',): void {
  const order = ['off', 'minimal', 'normal', 'verbose'];
  if (
    !host.announce ||
    host.disableAnnouncements ||
    order.indexOf(host.announceLevel) < order.indexOf(level)
  )
    return;
  handleVoice(host, message, false, 0);
}

/** Executes announceMessage for WarVirtualScroller. */
export function handleAnnounceMessage(host: VirtualScrollerHost, message: string, assertive = false): void {
  if (!host.disableAnnouncements) handleVoice(host, message, assertive, 0);
}

/** Executes voice for WarVirtualScroller. */
export function handleVoice(host: VirtualScrollerHost, message: string, assertive: boolean, wait: number): void {
  const flush = () => {
    host.liveTimer = undefined;
    host.send('announce', {
      message,
      politeness: assertive ? 'assertive' : 'polite',
    });
    const el = host.renderRoot?.querySelector<HTMLElement>(
      assertive ? '[data-live="assertive"]' : '[data-live="polite"]',
    );
    if (!el) return;
    if (el.textContent === message) {
      el.textContent = '';
      queueMicrotask(() => (el.textContent = message));
    } else el.textContent = message;
  };
  if (!assertive) clearTimeout(host.liveTimer);
  if (assertive || wait <= 0) flush();
  else host.liveTimer = setTimeout(flush, wait);
}
