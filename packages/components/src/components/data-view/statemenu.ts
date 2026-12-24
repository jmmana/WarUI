/**
 * The saved views menu, drawn into an element of the app: a menu button with the
 * views and the actions on the applied one, and a field to save a new view.
 */
export interface WarDataViewMenuModel {
  views: { id: string; name: string; isDefault?: boolean }[];
  status?: { id: string; name: string; isModified: boolean };
  save(name: string): unknown;
  apply(id: string): unknown;
  rename(id: string, name: string): unknown;
  remove(id: string): unknown;
  setDefault(id: string): unknown;
}

interface Menu {
  model: WarDataViewMenuModel;
  button: HTMLButtonElement;
  list: HTMLElement;
  field: HTMLInputElement;
  drawn?: string;
}

const menus = new WeakMap<HTMLElement, Menu>();

function createButton(doc: Document, text: string, run: () => void): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.addEventListener('click', run);
  return button;
}

function setOpen(menu: Menu, isOpen: boolean): void {
  menu.list.hidden = !isOpen;
  menu.button.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) menu.list.querySelector<HTMLElement>('button')?.focus();
  else menu.button.focus();
}

/** Arrows move between the items, Home and End go to the ends, Escape closes. */
function handleKeys(menu: Menu, event: KeyboardEvent): void {
  if (event.key === 'Escape' || event.key === 'Tab') return setOpen(menu, false);
  const items = [...menu.list.querySelectorAll<HTMLElement>('button')];
  const at = items.indexOf(event.target as HTMLElement);
  const step: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 };
  if (!(event.key in step)) return;
  event.preventDefault();
  items[(step[event.key]! + items.length) % items.length]?.focus();
}

function createItems(menu: Menu, doc: Document): HTMLButtonElement[] {
  const { views, status } = menu.model;
  const item = (text: string, run: () => void, role = 'menuitem'): HTMLButtonElement => {
    const button = createButton(doc, text, () => {
      setOpen(menu, false);
      run();
    });
    button.setAttribute('role', role);
    button.tabIndex = -1;
    return button;
  };
  const items = views.map((view) => {
    const choice = item(view.isDefault ? `${view.name} (default)` : view.name, () => menu.model.apply(view.id), 'menuitemradio');
    choice.setAttribute('aria-checked', String(view.id === status?.id));
    return choice;
  });
  if (!status) return items;
  if (status.isModified)
    items.push(
      item('Save changes', () => menu.model.save(status.name)),
      item('Revert', () => menu.model.apply(status.id)),
    );
  items.push(
    item('Rename to the typed name', () => menu.model.rename(status.id, menu.field.value)),
    item('Set or unset as default', () => menu.model.setDefault(status.id)),
    item('Delete', () => {
      if (doc.defaultView?.confirm(`Delete the view "${status.name}"?`)) menu.model.remove(status.id);
    }),
  );
  return items;
}

function createMenu(container: HTMLElement, model: WarDataViewMenuModel): Menu {
  const doc = container.ownerDocument;
  const list = doc.createElement('div');
  const field = doc.createElement('input');
  const button = createButton(doc, 'Views', () => setOpen(menu, Boolean(list.hidden)));
  const menu: Menu = { model, button, list, field };
  button.setAttribute('aria-haspopup', 'menu');
  button.setAttribute('aria-expanded', 'false');
  list.setAttribute('role', 'menu');
  list.setAttribute('aria-label', 'Saved views');
  list.hidden = true;
  list.addEventListener('keydown', (event) => handleKeys(menu, event));
  field.setAttribute('aria-label', 'View name');
  const save = createButton(doc, 'Save current as', () => {
    if (menu.model.save(field.value)) field.value = '';
  });
  container.replaceChildren(button, list, field, save);
  return menu;
}

/** Draws the menu, again only when the views or the applied one changed. */
export function syncViewMenu(container: HTMLElement, model: WarDataViewMenuModel): void {
  let menu = menus.get(container);
  if (!menu) menus.set(container, (menu = createMenu(container, model)));
  menu.model = model;
  const drawn = JSON.stringify([model.views, model.status]);
  if (menu.drawn === drawn) return;
  menu.drawn = drawn;
  const { status } = model;
  // The state of the applied view is in words, not in a mark alone.
  menu.button.textContent = status ? `Views: ${status.name}${status.isModified ? ' (modified)' : ''}` : 'Views';
  menu.list.replaceChildren(...createItems(menu, container.ownerDocument));
}
