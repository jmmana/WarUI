import { TreeQueryUiBase } from './tree-query-ui-base.js';

/** Opening and closing the column filter menu. */
export abstract class TreeQueryUiMenuState extends TreeQueryUiBase {
  // ---------------------------------------------------------- column menu

  toggleMenu(id: string): void {
    const q = this.q;
    if (q.menuOpen === id) return this.closeMenu();
    q.menuOpen = id;
    q.menuTab = 'filter';
    q.menuSetSearch = '';
    const cur = this.columnFilter(id);
    q.menuDraft = {
      operator: cur?.conditions[0]?.operator,
      value: this.show(id, cur?.conditions[0]?.value),
      valueTo: this.show(id, cur?.conditions[0]?.valueTo),
      join: cur?.join,
      operator2: cur?.conditions[1]?.operator,
      value2: this.show(id, cur?.conditions[1]?.value),
    };
    const set =
      cur?.conditions[0]?.operator === 'in'
        ? cur.conditions[0].value
        : undefined;
    q.menuSet = Array.isArray(set) ? new Set(set.map(String)) : undefined;
    this.grid.requestUpdate();
  }

  closeMenu(): void {
    this.q.menuOpen = undefined;
    this.q.menuDraft = {};
    this.q.menuSet = undefined;
    this.grid.requestUpdate();
  }
}
