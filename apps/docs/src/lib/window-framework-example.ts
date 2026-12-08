import type { Example, Framework } from './examples.js';

type Demo = Omit<Example, 'element' | 'sources' | 'status' | 'controls'> &
  Partial<Pick<Example, 'controls'>>;

/** An integration demo: a real host framework (or element) and its source. */
export function windowFramework(
  demo: Demo,
  sources: Partial<Record<Framework, string>>,
): Example {
  const tag = '<war-window open heading="Notes">Content</war-window>';
  return {
    element: 'war-window',
    status: 'stable',
    controls: [],
    ...demo,
    sources: {
      html: tag,
      react: '<WarWindow open heading="Notes">Content</WarWindow>',
      angular:
        '<war-window-angular [open]="true" heading="Notes">Content</war-window-angular>',
      vue: '<WarWindow open heading="Notes">Content</WarWindow>',
      blazor: '<WarWindow Open="true" Heading="Notes">Content</WarWindow>',
      ...sources,
    },
  };
}

/** A stage the window stays inside, plus a labelled output. */
export function frameworkStage(target: HTMLElement) {
  const doc = target.ownerDocument;
  const stage = doc.createElement('div');
  stage.style.cssText =
    'position:relative;inline-size:min(40rem,80vw);block-size:20rem;overflow:hidden;border:1px dashed';
  const output = doc.createElement('output');
  output.setAttribute('aria-label', 'Host state');
  output.style.display = 'block';
  target.append(stage, output);
  return { stage, output, say: (text: string) => (output.textContent = text) };
}

/** Runs `cleanup` once the example's target leaves its parent. */
export function onRemoved(target: HTMLElement, cleanup: () => void): void {
  const parent = target.parentNode;
  if (!parent) return;
  const observer = new MutationObserver(() => {
    if (target.parentNode === parent) return;
    observer.disconnect();
    cleanup();
  });
  observer.observe(parent, { childList: true });
}
