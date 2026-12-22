/** The tool rows and group headings of the list box, loaded when a property that shows one is set. */
import type { ListBoxHost } from '../list-box-host.js';
import { renderTools } from '../list-box-render-chrome.js';
import { renderFooter } from '../list-box-render-footer.js';
import { renderGroupedRows } from '../list-box-render-groups.js';
import type { WarListBoxEntry } from '../list-box-model.js';

type Row = (entry: WarListBoxEntry) => unknown;

/** Renders the rows above the list (`tools`), below it (`footer`) or grouped in it (`groups`). */
export function render(
  host: ListBoxHost,
  part: 'tools' | 'footer' | 'groups',
  shown: WarListBoxEntry[],
  row: Row,
) {
  if (part === 'groups') return renderGroupedRows(host, shown, row);
  return part === 'tools' ? renderTools(host) : renderFooter(host);
}
