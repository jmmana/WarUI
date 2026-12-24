/**
 * A stand-in for `cy` that runs the data view commands in the page, for the
 * tests and the docs example. It is not part of the package and it is not
 * Cypress: it does not retry.
 */
type Runner = Parameters<
  typeof import('@warlockcode/warui/testing').createDataViewCommands
>[0];
type DataViewCypressChain = Runner['cy'] extends { get(selector: string): infer C }
  ? C
  : never;

export interface StandInCypress extends Runner {
  /** Runs one command and resolves with the text of what it yields. */
  run(name: string, ...parameters: unknown[]): Promise<string>;
}

type Step = (subject: Element | ShadowRoot | undefined) => unknown;

/** Returns a stand-in that looks elements up in `page`. */
export function createStandInCypress(page: ParentNode): StandInCypress {
  const commands = new Map<string, (...parameters: unknown[]) => unknown>();
  let queue: Step[] = [];
  const getFound = (found: Element | null | undefined, selector: string): Element => {
    if (!found) throw new Error(`no element ${selector}`);
    return found;
  };
  const add = (step: Step): DataViewCypressChain => {
    queue.push(step);
    return chain;
  };
  const chain: DataViewCypressChain = {
    get: (selector) => add(() => getFound(page.querySelector(selector), selector)),
    shadow: () => add((subject) => (subject as Element).shadowRoot),
    find: (selector) => add((subject) => getFound(subject?.querySelector(selector), selector)),
    contains: (selector, text) =>
      add((subject) => getFound([...(subject?.querySelectorAll(selector) ?? [])].find((node) => node.textContent?.includes(text)), `${selector} ${text}`)),
    then: (run) =>
      add(async (subject) => {
        await run([subject as Element]);
        return subject;
      }),
    click: () => add((subject) => ((subject as HTMLElement).click(), subject)),
    clear: () => add((subject) => (((subject as HTMLInputElement).value = ''), subject)),
    type: (text) =>
      add((subject) => {
        (subject as HTMLInputElement).value = text;
        subject?.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        return subject;
      }),
  };
  return {
    Cypress: { Commands: { add: (name, run) => void commands.set(name, run) } },
    cy: chain,
    async run(name, ...parameters) {
      queue = [];
      commands.get(name)!(...parameters);
      let subject: unknown;
      for (const step of queue) subject = await step(subject as Element);
      return (subject as Element | undefined)?.textContent ?? '';
    },
  };
}
