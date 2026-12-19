import type { WarTabsCause, WarTabsChangeDetail } from './types.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes select for WarTabs. */
export function select(host: TabsHost, value: string): void {
  host.choose(value, 'api');
}

/** Executes choose for WarTabs. */
export function choose(host: TabsHost, value: string, cause: WarTabsCause): void {
  const previousValue = host.current();
  const tab = host.find(value);
  if (!tab || tab.disabled || tab.hidden || value === previousValue) return;
  if (!host.reachable(value)) return;
  const detail = host.detail(value, previousValue, cause);
  if (!host.fire('beforechange', detail, { cancelable: true })) return;
  const guard = host.beforeLeave?.(previousValue, value);
  const finish = (answer: boolean | string | undefined) => {
    if (answer === false || typeof answer === 'string') {
      host.notice = typeof answer === 'string' ? answer : '';
      return;
    }
    host.commit(detail);
  };
  if (guard instanceof Promise)
    void guard.then(finish, (error: unknown) =>
      host.report('beforeLeave', error),
    );
  else finish(guard);
}

/** Executes detail for WarTabs. */
export function detail(host: TabsHost, value: string, previousValue: string, cause: WarTabsCause,): WarTabsChangeDetail {
  return {
    value,
    previousValue,
    cause,
    index: host.tabs().findIndex((tab) => tab.value === value),
    programmatic: cause !== 'pointer' && cause !== 'keyboard',
  };
}

/** Executes commit for WarTabs. */
export function commit(host: TabsHost, detail: WarTabsChangeDetail): void {
  host.notice = '';
  if (!host.controlled) host.apply(detail.value, detail.cause);
  host.fire('change', detail);
  host.fire('value-change', detail.value);
}

/** Executes apply for WarTabs. */
export function apply(host: TabsHost, value: string, cause: WarTabsCause): void {
  const previous = host.current();
  host.saveScroll(previous);
  if (previous && cause !== 'history') {
    host.past.push(previous);
    while (host.past.length > host.historyLimit) host.past.shift();
  }
  host.value = value;
  host.stats.set(value, (host.stats.get(value) ?? 0) + 1);
  host.fire('interaction', { value, cause });
  host.writeStored(value);
  if (cause !== 'url') host.writeAddress(value);
}

/** Executes reset for WarTabs. */
export function reset(host: TabsHost): void {
  const value = host.defaultValue || host.enabled()[0]?.value || '';
  host.forget();
  host.choose(value, 'api');
}

/** Executes back for WarTabs. */
export function back(host: TabsHost): void {
  const value = host.past.pop();
  if (value !== undefined) host.choose(value, 'history');
}

/** Computes history for WarTabs. */
export function history(host: TabsHost): readonly string[] {
  return [...host.past];
}

/** Executes step for WarTabs. */
export function step(host: TabsHost, offset: number): void {
  const tabs = host.enabled();
  let index = tabs.findIndex((tab) => tab.value === host.current()) + offset;
  if (host.loop) index = (index + tabs.length) % tabs.length;
  const target = tabs[index];
  if (target) host.choose(target.value, 'api');
}

/** Executes next for WarTabs. */
export function next(host: TabsHost): void {
  if (host.mode === 'steps') host.complete(host.current());
  host.step(1);
}

/** Executes previous for WarTabs. */
export function previous(host: TabsHost): void {
  host.step(-1);
}

/** Executes reachable for WarTabs. */
export function reachable(host: TabsHost, value: string): boolean {
  if (host.mode !== 'steps' || !host.linear) return true;
  const tabs = host.tabs();
  const index = tabs.findIndex((tab) => tab.value === value);
  return tabs.slice(0, index).every((tab) => tab.completed);
}

/** Executes complete for WarTabs. */
export function complete(host: TabsHost, value: string, completed = true): void {
  host.change(value, { completed });
}

/** Executes focusTab for WarTabs. */
export function focusTab(host: TabsHost, value: string): void {
  host.focused = value;
  host.button(value)?.focus();
}

/** Executes switched for WarTabs. */
export function switched(host: TabsHost, previous: string, value: string): void {
  const node = host.panelNode(value);
  if (node && host.keepScroll) node.scrollTop = host.scrolls.get(value) ?? 0;
  if (!previous) return;
  const tabs = host.tabs();
  const at = (key: string) => tabs.findIndex((tab) => tab.value === key);
  host.style.setProperty(
    '--war-tabs-slide-from',
    at(value) > at(previous) ? '2rem' : '-2rem',
  );
  host.reveal();
  host.retire(previous);
  const label = (key: string) => host.find(key)?.label ?? key;
  host.lastSummary = host.text('tabsChanged', {
    from: label(previous),
    to: label(value),
  });
  host.say(
    host.announceLevel === 'verbose'
      ? host.text('tabsSelected', {
          label: label(value),
          position: at(value) + 1,
          total: tabs.length,
        })
      : label(value),
  );
}
