import type { PropertyValues } from 'lit';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { TimelineHost } from './timeline-host.js';
import type * as Theming from './features/theming.js';

/** Executes willUpdate for WarTimeline. */
export function willUpdate(host: TimelineHost, changed: PropertyValues): void {
  if (
    !host.hasUpdated ||
    [
      'events',
      'dateField',
      'titleField',
      'adapter',
      'now',
      'clock',
      'dateFormat',
    ].some((key) => changed.has(key))
  )
    host.rebuild();
  host.renders++;
  host.renderStart = performance.now();
}

/** Executes updated for WarTimeline. */
export function updated(host: TimelineHost, changed: PropertyValues): void {
  host.renderTime = performance.now() - host.renderStart;
  host.applyStyles();
  host.drawLinks();
  if (changed.has('reminders') && host.reminders?.length) {
    clearInterval(host.reminderTimer);
    host.remind();
    host.reminderTimer = setInterval(() => host.remind(), 1000);
  }
  host.dataset['state'] =
    host.failure || host.error
      ? 'error'
      : host.loading
        ? 'loading'
        : host.items_.length
          ? 'ready'
          : 'empty';
  const locale = `${host.resolvedLocale} ${host.direction}`;
  if (host.lastLocale && host.lastLocale !== locale)
    host.emit('locale-change', { locale: host.resolvedLocale });
  host.lastLocale = locale;
  if (host.renderBudget && host.renderTime > host.renderBudget)
    host.emit('over-budget', { ms: host.renderTime });
}

/** Sets or clears one style property on a node. */
function setStyle(node: HTMLElement, name: string, value: string): void {
  if (value) node.style.setProperty(name, value);
  else node.style.removeProperty(name);
}

/** Applies the `data-css` rules and the scroller height through the CSSOM. */
function applyPositions(host: TimelineHost): void {
  // Positions go through the CSSOM so a strict style policy is satisfied.
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-css]',
  )) {
    for (const rule of node.dataset['css']!.split(';')) {
      const [name, value] = rule.split(':');
      if (name) setStyle(node, name, value ?? '');
    }
  }
  const scroller = host.scroller;
  if (scroller) {
    const size =
      host.height === undefined
        ? ''
        : /^[\d.]+$/.test(String(host.height))
          ? `${host.height}px`
          : String(host.height);
    setStyle(scroller, 'block-size', size);
  }
}

/** Executes applyStyles for WarTimeline. */
export function applyStyles(host: TimelineHost): void {
  host.setAttribute('data-variant', host.variant);
  host.setAttribute(
    'data-density',
    host.density ?? WarUIConfig.get().density ?? 'comfortable',
  );
  host.toggleAttribute('data-pan', host.pan);
  host.toggleAttribute('data-touch', host.touchTargets);
  applyPositions(host);
  for (const name of host.themed) host.style.removeProperty(name);
  host.themed = [];
  const tokens = host.feature<typeof Theming>('theming')?.getThemeTokens(host) ?? {};
  for (const [name, value] of Object.entries(tokens)) {
    host.style.setProperty(name, value);
    host.themed.push(name);
  }
}
