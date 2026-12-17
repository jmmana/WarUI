const escapeHtml = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string,
  );


export interface SelectServerProps {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  value?: string;
  name?: string;
  native?: boolean;
}


/** Closed-state HTML with no window or document access. */
export function selectRenderServer(props: SelectServerProps): string {
  const chosen = props.options.find((o) => o.value === props.value);
  if (props.native) {
    const opts = props.options
      .map(
        (o) =>
          `<option value="${escapeHtml(o.value)}"${o.value === props.value ? ' selected' : ''}>${escapeHtml(o.label)}</option>`,
      )
      .join('');
    return `<select id="${props.id}-trigger" name="${escapeHtml(props.name ?? '')}" aria-label="${escapeHtml(props.label)}">${opts}</select>`;
  }
  return `<button id="${props.id}-trigger" role="combobox" aria-expanded="false" aria-controls="${props.id}-listbox" aria-label="${escapeHtml(props.label)}">${escapeHtml(chosen?.label ?? '')}</button>`;
}


/** Hydration is clean when client markup equals server markup. */
export const selectHydrationMatches = (server: string, client: string) =>
  server === client;


/** Portal exists only on the client and only while open. */
export const selectPortalPlan = (isClient: boolean, open: boolean) => ({
  mount: isClient && open,
  serverMarkup: isClient ? undefined : '',
});


/** Skeleton first, resolved options after. */
export async function* selectStream(
  options: Promise<readonly string[]>,
): AsyncGenerator<string> {
  yield '<div data-skeleton></div>';
  const resolved = await options;
  yield `<ul>${resolved.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>`;
}


/** Island: queue early interactions and replay them after hydration. */
export function selectIsland(hydrate: () => (event: string) => void) {
  let handler: ((event: string) => void) | undefined;
  const queue: string[] = [];
  return {
    dispatch(event: string) {
      if (handler) handler(event);
      else queue.push(event);
    },
    hydrate() {
      handler = hydrate();
      const replayed = queue.splice(0);
      replayed.forEach((event) => handler?.(event));
      return replayed;
    },
    get hydrated() {
      return handler !== undefined;
    },
  };
}


export const selectThemeSheet = (
  parts: readonly string[],
  tokens: Record<string, string>,
) =>
  [
    `:host {${Object.entries(tokens)
      .map(([k, v]) => ` --war-select-${k}: ${v};`)
      .join('')} }`,
    ...parts.map((p) => `war-select::part(${p}) { }`),
  ].join('\n');
