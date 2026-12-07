import type { StateKit } from './grid-state-kit.js';
import type { SavedViewRecord, Views } from './state-views.js';

export interface ViewSwitcherLabels { readonly button: string; readonly menu: string; readonly modified: string; readonly save: string; readonly create: string; readonly remove: string; readonly none: string; readonly shared: string }
const defaultLabels: ViewSwitcherLabels = { button: 'Views', menu: 'Saved views', modified: 'modified', save: 'Save changes', create: 'Save as new view', remove: 'Delete view', none: 'No view', shared: 'shared' };

export interface ViewSwitcherOptions {
  readonly labels?: Partial<ViewSwitcherLabels>;
  readonly showShared?: boolean;
  readonly allowCreate?: boolean;
  readonly allowDelete?: boolean;
  /** Called when the user chooses Save as new view; return a name. */
  readonly askName?: () => string | undefined;
  readonly onError?: (error: unknown) => void;
}

/** Menu button pattern: arrow keys, Home/End, type-ahead, Escape returns focus. Every action also exists on `views`. */
export function mountViewSwitcher(container: HTMLElement, views: Views, kit: StateKit, options: ViewSwitcherOptions = {}): { destroy(): void; refresh(): void } {
  void kit;
  const l = { ...defaultLabels, ...options.labels };
  const doc = container.ownerDocument;
  const wrap = doc.createElement('div');
  const trigger = doc.createElement('button');
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  const menu = doc.createElement('ul');
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', l.menu);
  menu.hidden = true;
  wrap.append(trigger, menu);
  container.append(wrap);
  let items: HTMLElement[] = [];
  let typed = '';
  let typedTimer: ReturnType<typeof setTimeout> | undefined;

  const visible = (): SavedViewRecord[] => views.list().filter((v) => options.showShared !== false || v.scope === 'personal');
  const close = (focus = true) => { menu.hidden = true; trigger.setAttribute('aria-expanded', 'false'); if (focus) trigger.focus(); };
  const run = (work: () => Promise<unknown> | void) => { try { void Promise.resolve(work()).catch((e: unknown) => options.onError?.(e)); } catch (e) { options.onError?.(e); } };
  const refresh = () => {
    const applied = views.getAppliedId();
    const current = views.list().find((v) => v.id === applied);
    trigger.textContent = `${l.button}: ${current?.name ?? l.none}${current && views.isModified() ? ` (${l.modified})` : ''}`;
    menu.replaceChildren();
    const entry = (label: string, action: () => void, role: 'menuitem' | 'menuitemradio' = 'menuitem', checked = false) => {
      const li = doc.createElement('li');
      li.setAttribute('role', role);
      if (role === 'menuitemradio') li.setAttribute('aria-checked', String(checked));
      li.tabIndex = -1;
      li.textContent = label;
      li.addEventListener('click', () => { action(); close(); });
      menu.append(li);
    };
    for (const v of visible()) entry(`${v.name}${v.scope !== 'personal' ? ` (${l.shared})` : ''}`, () => views.apply(v.id), 'menuitemradio', v.id === applied);
    if (current && !current.readOnly) entry(l.save, () => run(() => views.update(current.id)));
    if (options.allowCreate !== false) entry(l.create, () => { const name = options.askName?.(); if (name) run(() => views.create(name)); });
    if (current && options.allowDelete !== false && !current.readOnly) entry(l.remove, () => run(() => views.remove(current.id)));
    items = [...menu.children] as HTMLElement[];
  };
  const focusAt = (i: number) => items[(i + items.length) % items.length]?.focus();
  const open = (at: 'first' | 'last' = 'first') => { refresh(); menu.hidden = false; trigger.setAttribute('aria-expanded', 'true'); focusAt(at === 'first' ? 0 : -1); };

  trigger.addEventListener('click', () => (menu.hidden ? open() : close()));
  trigger.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); open('first'); } else if (e.key === 'ArrowUp') { e.preventDefault(); open('last'); } });
  menu.addEventListener('keydown', (e) => {
    const i = items.indexOf(doc.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); focusAt(i + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusAt(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusAt(0); }
    else if (e.key === 'End') { e.preventDefault(); focusAt(-1); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (doc.activeElement as HTMLElement | null)?.click(); }
    else if (e.key.length === 1) {
      typed += e.key.toLowerCase();
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => { typed = ''; }, 600);
      const hit = items.findIndex((el) => el.textContent?.toLowerCase().startsWith(typed));
      if (hit >= 0) focusAt(hit);
    }
  });
  const off = views.onViewsChange(refresh);
  refresh();
  return { destroy() { off(); wrap.remove(); }, refresh };
}
