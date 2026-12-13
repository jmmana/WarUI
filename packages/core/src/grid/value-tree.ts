export interface WarGridValueNode {
  readonly label: string;
  readonly children: WarGridValueNode[];
}

/** Builds a hierarchical value list from delimited paths (a/b/c). */
export function buildGridValueTree(
  paths: readonly string[],
  separator = '/',
): WarGridValueNode[] {
  const roots: WarGridValueNode[] = [];
  for (const p of paths) {
    let level = roots;
    for (const part of p.split(separator)) {
      let node = level.find((n) => n.label === part);
      if (!node) {
        node = { label: part, children: [] };
        level.push(node);
      }
      level = node.children;
    }
  }
  return roots;
}

/** All leaf paths under a branch, for selecting a whole branch. */
export function selectGridValueBranch(
  paths: readonly string[],
  branchPath: string,
  separator = '/',
): string[] {
  return paths.filter(
    (p) => p === branchPath || p.startsWith(branchPath + separator),
  );
}
