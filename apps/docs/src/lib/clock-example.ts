import type { WarClock } from '@warlockcode/warui';
import type { Example } from './examples.js';

/** The same clock in every framework, from its HTML attributes. */
export function clockSources(attributes: string): Example['sources'] {
  const vue = attributes;
  const blazor = attributes.replace(
    /(^| )([a-z])([a-z-]*)/g,
    (_, space: string, first: string, rest: string) =>
      `${space}${first.toUpperCase()}${rest.replace(/-([a-z])/g, (__, letter: string) => letter.toUpperCase())}`,
  );
  const tail = attributes ? ` ${attributes}` : '';
  return {
    html: `<war-clock${tail}></war-clock>`,
    react: `<WarClock${tail} />`,
    angular: `<war-clock-angular${tail}></war-clock-angular>`,
    vue: `<WarClock${vue ? ` ${vue}` : ''} />`,
    blazor: `<WarClock${blazor ? ` ${blazor}` : ''} />`,
  };
}

/** Puts one clock with the given properties in `target`. */
export async function renderClockExample(
  target: HTMLElement,
  properties: Partial<WarClock>,
): Promise<WarClock> {
  await import('@warlockcode/warui/components/clock/war-clock');
  const clock = target.ownerDocument.createElement('war-clock');
  Object.assign(clock, properties);
  target.replaceChildren(clock);
  await clock.updateComplete;
  return clock;
}
