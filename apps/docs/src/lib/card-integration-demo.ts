import type { WarCard } from '@warlockcode/warui';

/** A card with buttons that call it and a status line that prints the events it fires. */
export function withTools(
  card: HTMLElement,
  tools: ReadonlyArray<{ label: string; run: (card: WarCard) => void }>,
  events: readonly string[] = [],
  initial = '',
): HTMLElement {
  const doc = card.ownerDocument;
  const wrap = doc.createElement('div');
  const line = doc.createElement('p');
  line.setAttribute('role', 'status');
  line.textContent = initial;
  wrap.append(card);
  for (const tool of tools) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = tool.label;
    button.addEventListener('click', () => tool.run(card as WarCard));
    wrap.append(button);
  }
  wrap.append(line);
  for (const name of events)
    card.addEventListener(name, (event) => {
      line.textContent = `${name}: ${JSON.stringify((event as CustomEvent).detail)}`;
    });
  return wrap;
}
