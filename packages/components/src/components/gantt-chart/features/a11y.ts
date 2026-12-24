/** Reduced motion, high contrast and forced colors. */
import type { ReactiveController } from 'lit';
import type { WarGanttChart } from '../war-gantt-chart.js';

export { a11yStyles as styles } from '../gantt-a11y-styles.js';

const QUERY = '(prefers-reduced-motion: reduce)';

const getQuery = (host: WarGanttChart) =>
  host.ownerDocument?.defaultView?.matchMedia?.(QUERY);

/** True when the option or, on `auto`, the system asks for less motion. */
export function isReducedMotion(host: WarGanttChart): boolean {
  const choice = host.a11y?.reducedMotion ?? 'auto';
  if (choice !== 'auto') return choice === 'always';
  return getQuery(host)?.matches ?? false;
}

/** Puts the classes and the duration on the chart. */
function applyClasses(host: WarGanttChart): void {
  const root = host.renderRoot.querySelector<HTMLElement>('.root');
  if (!root) return;
  const isReduced = isReducedMotion(host);
  const duration = Math.max(0, host.animation?.duration ?? 0);
  const theme = host.theme;
  const classes = {
    reduced: isReduced,
    animate: !isReduced && duration > 0,
    'high-contrast': theme?.highContrast === true,
    'outline-only': theme?.forcedColorsStrategy === 'outline-only',
    'critical-stripes': theme?.criticalPathStyle === 'stripes',
    'ignore-forced': host.a11y?.respectForcedColors === false,
  };
  for (const [name, isOn] of Object.entries(classes))
    root.classList.toggle(name, isOn);
  root.style.setProperty('--motion', `${duration}ms`);
  host.scrollBehaviour = classes.animate ? 'smooth' : 'auto';
}

/** Keeps the chart in step with its options and with the system. */
export function createController(host: WarGanttChart): ReactiveController {
  let query: MediaQueryList | undefined;
  const handleChange = () => {
    applyClasses(host);
    const detail = { reducedMotion: isReducedMotion(host) };
    host.onMotionPreferenceChange?.(detail);
    host.emitEvent('motion-preference-change', detail);
  };
  return {
    hostConnected() {
      query = getQuery(host);
      query?.addEventListener('change', handleChange);
    },
    hostDisconnected: () => query?.removeEventListener('change', handleChange),
    hostUpdated: () => applyClasses(host),
  };
}
