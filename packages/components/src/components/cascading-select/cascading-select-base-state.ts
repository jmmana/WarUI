import { type CascadingTree, type CascadingProblem, type CascadingNode } from './cascading-model.js';
import { tree, problems, activeNode, expandedPath, searchText, loadedCount, live, dirty, valid, msgs, selectedNodes, selectionSummary, selectedKeys } from './cascading-select-state.js';
import { getCascadingSelectHost } from './cascading-select-host.js';
import { type CascadingMessages } from './cascading-messages.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the internals handle and the read-only state accessors of the cascading select. */
export class CascadingSelectStateBase extends WarElement {
  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function' ? this.attachInternals() : undefined;

  get tree(): CascadingTree { return tree(getCascadingSelectHost(this)); }

  get problems(): readonly CascadingProblem[] { return problems(getCascadingSelectHost(this)); }

  get activeNode(): CascadingNode | undefined { return activeNode(getCascadingSelectHost(this)); }

  get expandedPath(): readonly CascadingNode[] { return expandedPath(getCascadingSelectHost(this)); }

  get searchText(): string { return searchText(getCascadingSelectHost(this)); }

  get loadedCount(): number { return loadedCount(getCascadingSelectHost(this)); }

  get live(): string { return live(getCascadingSelectHost(this)); }

  get dirty(): boolean { return dirty(getCascadingSelectHost(this)); }

  get valid(): boolean { return valid(getCascadingSelectHost(this)); }

  get msgs(): CascadingMessages { return msgs(getCascadingSelectHost(this)); }

  get selectedNodes(): CascadingNode[] { return selectedNodes(getCascadingSelectHost(this)); }

  get selectionSummary(): string { return selectionSummary(getCascadingSelectHost(this)); }

  get selectedKeys(): ReadonlySet<string> { return selectedKeys(getCascadingSelectHost(this)); }
}
