/** Small helpers shared by the WarButton feature examples. */
export type DemoLog = (message: string) => void;

export function buttonsIn(stage: HTMLElement): HTMLElement[] {
  return [...stage.querySelectorAll<HTMLElement>('war-button')];
}

/** Sets properties that attributes cannot express on a real war-button. */
export function setProps(
  element: Element | undefined,
  props: Record<string, unknown>,
): void {
  if (element) Object.assign(element, props);
}

export function liveRegionText(doc: Document, politeness: string): string {
  return (
    doc.querySelector(`[data-war-button-live="${politeness}"]`)?.textContent ??
    ''
  );
}

export function onEvent(
  element: Element | undefined,
  name: string,
  log: DemoLog,
  describe: (detail: unknown) => string,
): void {
  element?.addEventListener(name, (event) => {
    log(describe((event as CustomEvent).detail));
  });
}

export function pending(ms: number): () => Promise<void> {
  return () => new Promise((resolve) => setTimeout(resolve, ms));
}

/** Turns on development warnings and logs every `war-button-dev-warning`. */
export function watchDevWarnings(stage: HTMLElement, log: DemoLog): void {
  const ctor = customElements.get('war-button') as
    { development: boolean } | undefined;
  if (ctor) ctor.development = true;
  const seen: string[] = [];
  stage.addEventListener('war-button-dev-warning', (event) => {
    const { code, message } = (
      event as CustomEvent<{ code: string; message: string }>
    ).detail;
    seen.push(code);
    log(`${seen.length} warning(s): ${code} - ${message}`);
  });
}
