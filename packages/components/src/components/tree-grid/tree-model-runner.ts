/** Holds the code that puts loaded children in the tree: it arrives with the loadChildren option. */
type Runner = typeof import('./tree-model-load-run.js');

let runner: Runner | undefined;

/** Returns the code for loaded children, or undefined while it has not arrived. */
export function getRunner(): Runner | undefined {
  return runner;
}

/** Loads the code for loaded children and keeps it for later calls. */
export async function loadRunner(): Promise<Runner> {
  return (runner ??= await import('./tree-model-load-run.js'));
}
