import { type PivotTreeNode, buildFieldTree, searchFieldTree, flattenTree } from './pivot-field-tree.js';
import { PivotLayoutPersistenceBase } from './pivot-layout-ui-base-persistence.js';

/** Holds the field tree search, folders and panel visibility of the field list controller. */
export abstract class PivotLayoutTreeBase extends PivotLayoutPersistenceBase {
  // ---------------------------------------------------------- field tree

  protected fieldNodes(): PivotTreeNode[] {
    const fl = this.host.fieldList;
    const fields = [
      ...this.host.fieldDefs
        .filter((f) => f.visible !== false)
        .map((f) => ({
          name: f.name,
          caption: this.captionOf(f.name),
          ...(f.displayFolder ? { displayFolder: f.displayFolder } : {}),
        })),
      ...[...this.lazy.values()]
        .flat()
        .map((f) => ({ ...f, caption: this.captionOf(f.name) })),
    ];
    return buildFieldTree(fields, {
      ...(fl?.folderSeparator === undefined
        ? {}
        : { separator: fl.folderSeparator }),
      sort: fl?.sortFields ?? 'none',
    });
  }


  folderOpen(id: string): boolean {
    if (this.search && this.searchFolders.has(id)) return true;
    return (
      this.folderState.get(id) ??
      this.host.fieldList?.expandFoldersByDefault ??
      false
    );
  }

  protected searchFolders = new Set<string>();


  toggleFolder(id: string): void {
    const open = !this.folderOpen(id);
    this.folderState.set(id, open);
    this.host.dispatchEvent(
      new CustomEvent('war-folder-toggle', {
        detail: { path: id, expanded: open },
        bubbles: true,
        composed: true,
      }),
    );
    const fp = this.host.fieldList?.fieldsProvider;
    if (open && fp && this.host.fieldList?.lazyFolders && !this.lazy.has(id))
      void fp(id).then((list) => {
        this.lazy.set(
          id,
          list.map((f) => ({
            ...f,
            caption: f.caption ?? f.name,
            displayFolder: id.replaceAll(
              '/',
              this.host.fieldList?.folderSeparator ?? '\\',
            ),
          })),
        );
        this.host.requestUpdate();
      });
    this.host.requestUpdate();
  }


  setSearch(query: string): void {
    this.searchQuery = query;
    const fl = this.host.fieldList?.search;
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      if (query && !this.search) this.savedFolders = new Map(this.folderState);
      if (!query && this.savedFolders) {
        this.folderState = this.savedFolders;
        this.savedFolders = undefined;
      }
      this.search = query;
      const result = searchFieldTree(this.fieldNodes(), query, {
        ...(fl?.mode ? { mode: fl.mode } : {}),
        ...(fl?.matchDataField === undefined
          ? {}
          : { matchDataField: fl.matchDataField }),
      });
      this.searchFolders = result.folders;
      this.host.dispatchEvent(
        new CustomEvent('war-field-search', {
          detail: { query, count: result.count },
          bubbles: true,
          composed: true,
        }),
      );
      this.host.requestUpdate();
    }, fl?.debounceMs ?? 150);
  }


  visibleRows() {
    const fl = this.host.fieldList?.search;
    const base = this.fieldNodes();
    const tree = this.search
      ? searchFieldTree(base, this.search, {
          ...(fl?.mode ? { mode: fl.mode } : {}),
          ...(fl?.matchDataField === undefined
            ? {}
            : { matchDataField: fl.matchDataField }),
        }).tree
      : base;
    return flattenTree(tree, (id) => this.folderOpen(id));
  }


  // ---------------------------------------------------------------- panel

  show(): void {
    const fl = this.host.fieldList;
    if (!fl?.enabled) {
      this.host.warn('showFieldList() ignored: fieldList.enabled is false');
      return;
    }
    this.setVisible(true);
  }


  hide(): void {
    this.setVisible(false);
  }


  setVisible(v: boolean): void {
    if (this.visible === v) return;
    this.visible = v;
    this.host.dispatchEvent(
      new CustomEvent('war-field-list-visible-change', {
        detail: v,
        bubbles: true,
        composed: true,
      }),
    );
    this.host.requestUpdate();
  }
}
