import type { WarDataView } from '@warlockcode/warui';

const COLUMNS = [
  { field: 'id', header: 'Id' },
  { field: 'name', header: 'Name' },
];
const PART_SELECTOR = /^::part\([a-z0-9 -]+\)(:[a-z-]+)*$/;

/**
 * The rules of an editor text that style a part, each limited to one list.
 * Every other rule is dropped, so the text cannot style the rest of the page.
 */
export function getPartCss(text: string, id: string): string {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(text);
  return [...sheet.cssRules]
    .flatMap((rule) => {
      const { selectorText, style } = rule as CSSStyleRule;
      return PART_SELECTOR.test(selectorText ?? '')
        ? [`#${id}${selectorText}{${style.cssText}}`]
        : [];
    })
    .join('\n');
}

/** Sets the data and state the controls ask for. */
function applyState(element: WarDataView, state: string, selected: boolean): void {
  element.keyField = 'id';
  element.fieldMap = { title: 'name' };
  element.layout = 'table';
  element.rowColumns = COLUMNS;
  element.selectionMode = 'checkbox';
  element.paging = { mode: 'pager', pageSize: 3 };
  element.skeletonTemplate = () => '…';
  element.data =
    state === 'loading'
      ? new Promise(() => undefined)
      : state === 'empty'
        ? []
        : ['Fig', 'Apple', 'Pear', 'Plum'].map((name, index) => ({
            id: index + 1,
            name,
          }));
  element.selectedKeys = selected ? [2] : [];
}

/** Draws the parts inspector and the CSS editor beside the list. */
export function renderPartsDemo(
  element: WarDataView,
  state: string,
  selected: boolean,
  log: (message: string) => void,
): void {
  const doc = element.ownerDocument;
  element.id = 'data-view-parts';
  applyState(element, state, selected);
  const outline = doc.createElement('style');
  const custom = doc.createElement('style');
  const label = doc.createElement('label');
  label.textContent = 'CSS for this list (only ::part() rules apply; Tab leaves the editor)';
  const editor = doc.createElement('textarea');
  editor.rows = 4;
  editor.cols = 60;
  editor.placeholder = '::part(header-cell) { color: crimson }';
  editor.addEventListener('input', () => {
    custom.textContent = getPartCss(editor.value, element.id);
  });
  label.append(editor);
  const list = doc.createElement('ul');
  list.setAttribute('aria-label', 'Parts');
  element.after(label, list, outline, custom);
  void import('@warlockcode/warui').then(({ PART_NAMES }) => {
    for (const name of PART_NAMES) {
      const item = doc.createElement('li');
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = name;
      const show = (): void => {
        outline.textContent = `#${element.id}::part(${name}){outline:3px solid Highlight}`;
        const found = element.shadowRoot!.querySelectorAll(`[part~="${name}"]`);
        log(`${name}: ${found.length} in the list`);
      };
      const hide = (): void => {
        outline.textContent = '';
      };
      button.addEventListener('focus', show);
      button.addEventListener('mouseenter', show);
      button.addEventListener('blur', hide);
      button.addEventListener('mouseleave', hide);
      item.append(button);
      list.append(item);
    }
  });
}
