import type { WarMindMap, WarMindMapTopic } from '@warlockcode/warui';
import type { Example } from './examples.js';

/** The map most of the mind map examples show. */
export const MIND_MAP: WarMindMapTopic = {
  id: 'launch',
  text: 'Product launch',
  children: [
    {
      id: 'research',
      text: 'Research',
      icon: '🔍',
      children: [
        {
          id: 'interviews',
          text: 'Interviews',
          note: 'Ten customers, two weeks.',
        },
        { id: 'rivals', text: 'Competitors', link: 'https://example.com' },
      ],
    },
    {
      id: 'design',
      text: 'Design',
      children: [
        { id: 'wireframes', text: 'Wireframes' },
        {
          id: 'prototype',
          text: 'Prototype',
          collapsed: true,
          children: [
            { id: 'web', text: 'Web' },
            { id: 'mobile', text: 'Mobile' },
          ],
        },
      ],
    },
    {
      id: 'marketing',
      text: 'Marketing',
      children: [
        { id: 'blog', text: 'Blog' },
        { id: 'events', text: 'Events' },
      ],
    },
  ],
};

/** The same markup for every framework, with its own tag and value binding. */
export function mindMapSources(
  attributes = '',
  script = 'map.value = topics;',
): Example['sources'] {
  return {
    html: `<war-mind-map${attributes}></war-mind-map>\n<script type="module">\n  const map = document.querySelector('war-mind-map');\n  ${script}\n</script>`,
    react: `<WarMindMap value={topics}${attributes} />`,
    angular: `<war-mind-map-angular [value]="topics"${attributes}></war-mind-map-angular>`,
    vue: `<WarMindMap :value="topics"${attributes} />`,
    blazor: `<WarMindMap Value="topics"${attributes} />`,
  };
}

/** Puts a mind map and a line that says what happened in `target`. */
export async function renderMindMap(
  target: HTMLElement,
  properties: Partial<WarMindMap> = {},
): Promise<{ map: WarMindMap; output: HTMLElement }> {
  await import('@warlockcode/warui/components/mind-map/war-mind-map');
  const document = target.ownerDocument;
  const map = document.createElement('war-mind-map');
  const output = document.createElement('pre');
  output.setAttribute('aria-live', 'polite');
  output.style.whiteSpace = 'pre-wrap';
  Object.assign(map, { value: structuredClone(MIND_MAP), ...properties });
  map.addEventListener('war-value-change', () => {
    output.textContent = 'The map changed.';
  });
  target.replaceChildren(map, output);
  await map.updateComplete;
  return { map, output };
}

/** A row of buttons above the map, each running one of its methods. */
export function addMapButtons(
  map: WarMindMap,
  actions: readonly (readonly [string, () => unknown])[],
): void {
  for (const [label, run] of actions) {
    const button = map.ownerDocument.createElement('button');
    button.type = 'button';
    button.slot = 'toolbar';
    button.textContent = label;
    button.addEventListener('click', () => void run());
    map.append(button);
  }
}
