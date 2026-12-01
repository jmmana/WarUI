/**
 * Declarative panel reader (DASH-A02-F01).
 *
 * Reads `<war-dashboard-panel>` children of a container into plain
 * `PanelDefinition` objects. Text nodes, comments and other elements are
 * ignored. DOM order is kept.
 *
 * Attributes: `panel-id`, `col`, `row`, `width`, `height`, `title`.
 * Geometry attributes must be integers (optional sign, surrounding whitespace
 * allowed). Anything else logs one warning for that attribute and is left
 * unset, so the default from `createPanelModel` applies.
 */

import type { PanelDefinition, PanelWarn } from './panel-model.js';

const panelTag = 'war-dashboard-panel';

const geometryAttributes = [
  ['x', 'col'],
  ['y', 'row'],
  ['w', 'width'],
  ['h', 'height'],
] as const;

function parseInteger(
  element: Element,
  name: string,
  warn: PanelWarn,
): number | undefined {
  const raw = element.getAttribute(name);
  if (raw === null) return undefined;
  if (/^\s*[+-]?\d+\s*$/.test(raw)) {
    const value = Number.parseInt(raw, 10);
    if (Number.isSafeInteger(value)) return value;
  }
  warn(
    `<${panelTag}> attribute "${name}" has the invalid value "${raw}"; the default is used.`,
  );
  return undefined;
}

export function readDeclarativePanels(
  container: ParentNode,
  warn: PanelWarn = (message) => console.warn(message),
): PanelDefinition[] {
  const definitions: PanelDefinition[] = [];
  for (const element of Array.from(container.children)) {
    if (element.localName !== panelTag) continue;
    const definition: PanelDefinition = {};
    const id = element.getAttribute('panel-id');
    if (id !== null) definition.id = id;
    for (const [key, attribute] of geometryAttributes) {
      const value = parseInteger(element, attribute, warn);
      if (value !== undefined) definition[key] = value;
    }
    const title = element.getAttribute('title');
    if (title !== null) definition.title = title;
    definitions.push(definition);
  }
  return definitions;
}