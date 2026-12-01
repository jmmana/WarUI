import { afterEach, describe, expect, it } from 'vitest';
import { WarCalendar, type WarCalendarOptions } from './war-calendar.js';
import {
  findDuplicateIds,
  findUnresolvedReferences,
  listCalendarInstances,
  scopeCalendarIds,
  type InstanceScope,
} from './war-calendar-instances.js';

const hosts: HTMLElement[] = [];
const calendars: WarCalendar[] = [];
const scopes: InstanceScope[] = [];

function create(options?: WarCalendarOptions, idPrefix?: string) {
  const host = document.createElement('div');
  document.body.append(host);
  hosts.push(host);
  const calendar = new WarCalendar(host, options);
  calendar.mount();
  calendars.push(calendar);
  const scope = scopeCalendarIds(
    calendar,
    idPrefix === undefined ? {} : { idPrefix },
  );
  scopes.push(scope);
  return { host, calendar, scope };
}

function rootOf(calendar: WarCalendar): HTMLElement {
  const root = calendar.getRegionElement('body')?.parentElement;
  if (!root) throw new Error('calendar is not mounted');
  return root;
}

afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.dispose());
  calendars.splice(0).forEach((calendar) => calendar.unmount());
  hosts.splice(0).forEach((host) => host.remove());
});

describe('CALE-A01-F25 multiple instance isolation', () => {
  it('keeps ids unique for 55 instances sharing one prefix', () => {
    for (let i = 0; i < 55; i += 1) create(undefined, 'team');
    const ids = scopes.map((scope) => scope.instanceId);
    expect(new Set(ids).size).toBe(55);
    expect(ids.every((id) => id.startsWith('team-'))).toBe(true);
    expect(findDuplicateIds(document)).toEqual([]);
    expect(listCalendarInstances()).toHaveLength(55);
  });

  it('applies ids to the root and regions and keeps references resolvable', () => {
    const { calendar, scope } = create(undefined, 'a');
    const root = rootOf(calendar);
    expect(root.id).toBe(scope.instanceId);
    expect(calendar.getRegionElement('footer')?.id).toBe(scope.id('footer'));
    expect(calendar.getRegionElement('toolbar')?.getAttribute('aria-controls')).toBe(
      scope.id('body'),
    );
    expect(findUnresolvedReferences(root)).toEqual([]);
  });

  it('detects unresolved references', () => {
    const { calendar } = create();
    const root = rootOf(calendar);
    const stray = document.createElement('span');
    stray.setAttribute('aria-labelledby', 'missing');
    root.append(stray);
    expect(findUnresolvedReferences(root)).toEqual(['missing']);
  });

  it('re-applies ids when a hidden region is shown again', () => {
    const { calendar, scope } = create();
    calendar.setOptions({ showFooter: false });
    calendar.flush();
    calendar.setOptions({ showFooter: true });
    calendar.flush();
    expect(calendar.getRegionElement('footer')?.id).toBe(scope.id('footer'));
    expect(findDuplicateIds(document)).toEqual([]);
  });

  it('never delivers events from one instance to another', () => {
    const a = create().calendar;
    const b = create().calendar;
    const seen: string[] = [];
    a.on('regionvisibilitychange', () => seen.push('a'));
    b.on('regionvisibilitychange', () => seen.push('b'));
    a.setOptions({ showFooter: false });
    a.flush();
    expect(seen).toEqual(['a']);
  });

  it('keeps instance-scoped CSS variables on their own root', () => {
    const a = create().calendar;
    const b = create().calendar;
    rootOf(a).style.setProperty('--war-calendar-test', '1');
    expect(rootOf(b).style.getPropertyValue('--war-calendar-test')).toBe('');
  });

  it('supports a calendar nested in another calendar footer', () => {
    const slot = document.createElement('div');
    const inner = new WarCalendar(slot);
    inner.mount();
    calendars.push(inner);
    const outerHost = document.createElement('div');
    document.body.append(outerHost);
    hosts.push(outerHost);
    const outer = new WarCalendar(outerHost, { footerContent: slot });
    outer.mount();
    calendars.push(outer);
    const outerScope = scopeCalendarIds(outer, { idPrefix: 'cal' });
    const innerScope = scopeCalendarIds(inner, { idPrefix: 'cal' });
    scopes.push(outerScope, innerScope);
    expect(outer.getRegionElement('footer')?.contains(rootOf(inner))).toBe(true);
    expect(findDuplicateIds(outerHost)).toEqual([]);
    expect(findUnresolvedReferences(rootOf(inner))).toEqual([]);
    expect(innerScope.instanceId).not.toBe(outerScope.instanceId);
  });

  it('removes one instance without affecting the others', () => {
    const first = create();
    const second = create();
    first.scope.dispose();
    first.calendar.unmount();
    expect(listCalendarInstances()).toEqual([second.scope.instanceId]);
    expect(rootOf(second.calendar).id).toBe(second.scope.instanceId);
    second.calendar.setOptions({ showFooter: false });
    second.calendar.flush();
    expect(second.calendar.getRegionElement('footer')).toBeNull();
    expect(findDuplicateIds(document)).toEqual([]);
  });

  it('sanitizes the prefix and falls back to a default', () => {
    expect(create(undefined, 'my team!').scope.idPrefix).toBe('my-team-');
    expect(create(undefined, '   ').scope.idPrefix).toBe('war-calendar');
  });
});