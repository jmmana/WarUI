/**
 * The saved views menu, drawn into an element of the app: a menu button with the
 * views and the actions on the applied one, and a field to save a new view.
 */
export interface WarDataViewMenuModel {
  views: { id: string; name: string; isDefault?: boolean }[];
  status?: { id: string; name: string; isModified: boolean };
  text: (key: string, fallback: string, values?: Record<string, string>) => string;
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
  save: HTMLButtonElement;
  /** Why the typed name was refused. */
  problem: HTMLElement;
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

/** Says why the typed name was refused, in the field itself; nothing clears it. */
function setProblem(menu: Menu, problem = ''): void {
  menu.problem.textContent = problem;
  if (problem) menu.field.setAttribute('aria-invalid', 'true');
  else menu.field.removeAttribute('aria-invalid');
}

function handleRename(menu: Menu, id: string): void {
  if (menu.model.rename(id, menu.field.value)) return setProblem(menu);
  const { text } = menu.model;
  setProblem(
    menu,
    menu.field.value.trim()
      ? text('nameTaken', 'Another view already has that name')
      : text('nameEmpty', 'Type a name first'),
  );
  menu.field.focus();
}

/** One entry of the menu; `id` finds it again after a redraw. */
function createItem(menu: Menu, id: string, text: string, run: () => void, role = 'menuitem'): HTMLButtonElement {
  const button = createButton(menu.list.ownerDocument, text, () => {
    setOpen(menu, false);
    run();
  });
  button.setAttribute('role', role);
  button.setAttribute('data-item', id);
  button.tabIndex = -1;
  return button;
}

/** What can be done with the applied view. */
function createActions(menu: Menu, status: NonNullable<WarDataViewMenuModel['status']>): HTMLButtonElement[] {
  const { text } = menu.model;
  const changed = status.isModified
    ? [
        createItem(menu, 'save', text('saveChanges', 'Save changes'), () => menu.model.save(status.name)),
        createItem(menu, 'revert', text('revert', 'Revert'), () => menu.model.apply(status.id)),
      ]
    : [];
  const ask = (): string => text('confirmDelete', `Delete the view "${status.name}"?`, { name: status.name });
  return [
    ...changed,
    createItem(menu, 'rename', text('rename', 'Rename to the typed name'), () => handleRename(menu, status.id)),
    createItem(menu, 'default', text('setDefault', 'Set or unset as default'), () => menu.model.setDefault(status.id)),
    createItem(menu, 'delete', text('delete', 'Delete'), () => {
      if (menu.list.ownerDocument.defaultView?.confirm(ask())) menu.model.remove(status.id);
    }),
  ];
}

function createItems(menu: Menu): HTMLButtonElement[] {
  const { views, status, text } = menu.model;
  const items = views.map((view) => {
    const label = view.isDefault ? text('defaultName', `${view.name} (default)`, { name: view.name }) : view.name;
    const choice = createItem(menu, `view:${view.id}`, label, () => menu.model.apply(view.id), 'menuitemradio');
    choice.setAttribute('aria-checked', String(view.id === status?.id));
    return choice;
  });
  return status ? [...items, ...createActions(menu, status)] : items;
}

let problems = 0;

function createMenu(container: HTMLElement, model: WarDataViewMenuModel): Menu {
  const doc = container.ownerDocument;
  const list = doc.createElement('div');
  const field = doc.createElement('input');
  const problem = doc.createElement('span');
  const button = createButton(doc, '', () => setOpen(menu, Boolean(list.hidden)));
  const save = createButton(doc, '', () => {
    if (menu.model.save(field.value)) field.value = '';
    else if (!field.value.trim()) setProblem(menu, menu.model.text('nameEmpty', 'Type a name first'));
  });
  const menu: Menu = { model, button, list, field, save, problem };
  button.setAttribute('aria-haspopup', 'menu');
  button.setAttribute('aria-expanded', 'false');
  list.setAttribute('role', 'menu');
  list.hidden = true;
  list.addEventListener('keydown', (event) => handleKeys(menu, event));
  problem.id = `war-view-problem-${++problems}`;
  problem.setAttribute('role', 'status');
  field.setAttribute('aria-describedby', problem.id);
  field.addEventListener('input', () => setProblem(menu));
  container.replaceChildren(button, list, field, save, problem);
  return menu;
}

/** The words of the applied view and of the fixed parts, which follow the view's texts. */
function syncMenuText(menu: Menu): string[] {
  const { status, text } = menu.model;
  const title = text('title', 'Views');
  // The state of the applied view is in words, not in a mark alone.
  const name = status?.isModified ? `${status.name} ${text('modified', '(modified)')}` : status?.name;
  const words = [name ? `${title}: ${name}` : title, text('list', 'Saved views'), text('name', 'View name'), text('saveAs', 'Save current as')];
  menu.button.textContent = words[0]!;
  menu.list.setAttribute('aria-label', words[1]!);
  menu.field.setAttribute('aria-label', words[2]!);
  menu.save.textContent = words[3]!;
  return words;
}

/** Draws the items again; the focus stays on the same one, or goes to the menu button. */
function syncItems(menu: Menu): void {
  const root = menu.list.getRootNode() as Document | ShadowRoot;
  const held = menu.list.contains(root.activeElement) ? root.activeElement!.getAttribute('data-item') : null;
  menu.list.replaceChildren(...createItems(menu));
  if (held === null) return;
  const again = [...menu.list.querySelectorAll<HTMLElement>('[data-item]')].find(
    (item) => item.getAttribute('data-item') === held,
  );
  if (again) again.focus();
  else setOpen(menu, false);
}

/** Draws the menu, again only when the views, the applied one or the texts changed. */
export function syncViewMenu(container: HTMLElement, model: WarDataViewMenuModel): void {
  let menu = menus.get(container);
  if (!menu) menus.set(container, (menu = createMenu(container, model)));
  menu.model = model;
  const drawn = JSON.stringify([model.views, model.status, syncMenuText(menu), model.text('delete', 'Delete')]);
  if (menu.drawn === drawn) return;
  menu.drawn = drawn;
  syncItems(menu);
}
