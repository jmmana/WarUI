import { tooltipExample, tooltipSource } from './tooltip-example.js';
import type { Attribute } from './element-example.js';
import type { Example } from './examples.js';

export function appearanceExample(
  example: Omit<Example, 'element' | 'status' | 'sources'>,
  content: string,
  attributes: readonly Attribute[],
  styles = '',
) {
  return tooltipExample(example, (frame) => {
    const source = tooltipSource(frame, content, attributes);
    return styles ? `<style>\n${styles}\n</style>\n${source}` : source;
  });
}
