import type { WarCard } from '@warlockcode/warui';

export interface DemoTool {
  label: string;
  run: (card: WarCard, cards: WarCard[]) => void;
}

/**
 * Cards with buttons that act on them and a status line. `report` is printed
 * after every tool and every listed event, so a counter shown to the reader is
 * always the value the card reports right now.
 */
export function reliabilityDemo(
  first: HTMLElement,
  options: {
    count?: number;
    tools: readonly DemoTool[];
    events?: readonly string[];
    report: (card: WarCard, cards: WarCard[]) => string;
    prepare?: (card: WarCard, index: number) => void;
  },
): HTMLElement {
  const doc = first.ownerDocument;
  const wrap = doc.createElement('div');
  const line = doc.createElement('p');
  line.setAttribute('role', 'status');
  const cards: WarCard[] = [first as WarCard];
  for (let i = 1; i < (options.count ?? 1); i++) {
    const copy = first.cloneNode(true) as WarCard;
    cards.push(copy);
  }
  cards.forEach((card, index) => {
    options.prepare?.(card, index);
    wrap.append(card);
  });
  const show = (): void => {
    line.textContent = options.report(cards[0]!, cards);
  };
  for (const tool of options.tools) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = tool.label;
    button.addEventListener('click', () => {
      tool.run(cards[0]!, cards);
      queueMicrotask(show);
    });
    wrap.append(button);
  }
  wrap.append(line);
  for (const name of options.events ?? [])
    cards[0]!.addEventListener(name, (event) => {
      line.textContent = `${name}: ${JSON.stringify((event as CustomEvent).detail)}`;
    });
  queueMicrotask(() => queueMicrotask(show));
  return wrap;
}
