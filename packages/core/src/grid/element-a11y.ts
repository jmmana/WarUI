/**
 * Caption, description and spoken announcements of `<war-grid>` (GRID-A23).
 */
import type { GridApi } from './create-grid.js';
import type { WarGridTexts } from './element-texts.js';

export interface ElementA11yHost {
  readonly element: HTMLElement;
  /** The bordered frame of the view. */
  readonly frame: HTMLElement;
  /** The element with role="grid". */
  readonly gridElement: HTMLElement;
  readonly grid: GridApi<object>;
  readonly texts: () => WarGridTexts;
  readonly caption: string | undefined;
  readonly description: string | undefined;
  readonly announce: boolean;
  /** The grid has its own `label`, which wins over the caption. */
  readonly named: boolean;
}

let sequence = 0;
const hidden =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';

export function mountElementA11y(host: ElementA11yHost): () => void {
  const { element, frame, gridElement, grid } = host;
  const doc = element.ownerDocument;
  const releases: (() => void)[] = [];
  const add = (text: string, className: string) => {
    const node = doc.createElement('div');
    node.className = className;
    node.id = `${className}-${++sequence}`;
    node.textContent = text;
    releases.push(() => node.remove());
    return node;
  };

  if (host.caption) {
    const caption = add(host.caption, 'wg-caption');
    frame.prepend(caption);
    if (!host.named) {
      gridElement.setAttribute('aria-labelledby', caption.id);
      releases.push(() => gridElement.removeAttribute('aria-labelledby'));
    }
  }
  if (host.description) {
    const description = add(host.description, 'wg-description');
    description.style.cssText = hidden;
    frame.append(description);
    gridElement.setAttribute('aria-describedby', description.id);
    releases.push(() => gridElement.removeAttribute('aria-describedby'));
  }
  if (host.announce) {
    const region = add('', 'wg-announcer');
    region.setAttribute('role', 'status');
    region.style.cssText = hidden;
    frame.append(region);
    const offSort = grid.on('sortChanged', ({ sort }) => {
      const texts = host.texts();
      const headers = new Map(
        grid.getColumns().map((column) => [column.id, column.header]),
      );
      region.textContent = sort.length
        ? texts.announceSorted(
            sort
              .map(
                (key) =>
                  `${headers.get(key.columnId) ?? key.columnId}, ${
                    key.direction === 'asc'
                      ? texts.announceAscending
                      : texts.announceDescending
                  }`,
              )
              .join('; '),
          )
        : texts.announceUnsorted;
    });
    const filtered = () =>
      // The rows are redrawn after the event: count them afterwards.
      setTimeout(() => {
        const count = Number(gridElement.getAttribute('aria-rowcount'));
        if (count > 0)
          region.textContent = host.texts().announceRows(count - 1);
      });
    element.addEventListener('war-filter-change', filtered);
    releases.push(offSort, () =>
      element.removeEventListener('war-filter-change', filtered),
    );
  }
  return () => {
    for (const release of releases) release();
  };
}
