/** GRID-A07-F17: custom header and header group templates. */

export interface HeaderRendererProps {
  readonly columnId: string;
  readonly header: string;
  readonly sortState: 'asc' | 'desc' | null;
  toggleSort(multi?: boolean): void;
  openColumnMenu(anchor: HTMLElement): void;
}

export type HeaderRenderer = (
  host: HTMLElement,
  props: HeaderRendererProps,
) => void;

export interface HeaderTemplatesOptions {
  readonly renderers: Readonly<Record<string, HeaderRenderer>>;
  readonly getHeader: (columnId: string) => string;
  readonly getSort: (columnId: string) => 'asc' | 'desc' | null;
  readonly toggleSort: (columnId: string, multi: boolean) => void;
  readonly openColumnMenu?: (columnId: string, anchor: HTMLElement) => void;
}

/**
 * Fills a header cell with a template. The cell keeps its own role and
 * aria-sort; interactive children marked `data-war-no-sort` never sort.
 */
export function createHeaderTemplates(options: HeaderTemplatesOptions) {
  return (cell: HTMLElement, columnId: string): boolean => {
    const renderer = options.renderers[columnId];
    if (!renderer) return false;
    const host = cell.ownerDocument.createElement('span');
    host.dataset.warHeader = columnId;
    for (const type of ['click', 'keydown', 'dblclick', 'mousedown'] as const)
      host.addEventListener(type, (event) => {
        const target = event.target as Element;
        if (!target.closest('[data-war-no-sort]')) return;
        if (
          type === 'keydown' &&
          !['Enter', ' '].includes((event as KeyboardEvent).key)
        )
          return;
        event.stopPropagation();
      });
    renderer(host, {
      columnId,
      header: options.getHeader(columnId),
      sortState: options.getSort(columnId),
      toggleSort: (multi = false) => options.toggleSort(columnId, multi),
      openColumnMenu: (anchor) => options.openColumnMenu?.(columnId, anchor),
    });
    cell.querySelector('.wgd-label')?.replaceChildren(host);
    if (!host.isConnected) cell.prepend(host);
    return true;
  };
}
