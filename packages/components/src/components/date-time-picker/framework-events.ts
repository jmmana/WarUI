/** Maps a picker DOM event to the name each framework wrapper exposes for it. */
export type FrameworkName = 'html' | 'react' | 'vue' | 'angular';

const pascal = (text: string): string =>
  text
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

/** `war-value-change` becomes `onValueChange`, `on:war-value-change`, `valueChange`. */
export function frameworkEventName(
  event: string,
  framework: FrameworkName,
): string {
  const bare = event.replace(/^war-/, '');
  switch (framework) {
    case 'html':
      return event;
    case 'react':
      return `on${pascal(bare)}`;
    case 'vue':
      return `on:${event}`;
    case 'angular': {
      const p = pascal(bare);
      return p.charAt(0).toLowerCase() + p.slice(1);
    }
  }
}

/** Event names declared in the event map source. */
export function declaredEvents(eventMapSource: string): string[] {
  return [...eventMapSource.matchAll(/^ {2}'(war-[a-z-]+)':/gm)].map(
    (m) => m[1]!,
  );
}
