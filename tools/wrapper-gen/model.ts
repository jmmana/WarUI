import type { ElementModel } from './model-types.ts';
export type {
  ElementModel,
  EventModel,
  Manifest,
  PropertyModel,
  TwoWayModel,
} from './model-types.ts';
export { twoWayModels } from './model-two-way.ts';
export { publicTypeImport } from './model-public-types.ts';
export { readElements } from './model-read.ts';
export function nativeTypeImport(element: ElementModel): string {
  if (!element.nativeModule) return '';
  return `import type { ${element.name} as NativeElement${element.eventMap ? `, ${element.eventMap}` : ''} } from ${JSON.stringify(element.nativeModule)};\n`;
}
