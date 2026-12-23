import type { WarButtonConfigDefaults } from '../../components/button/button-config.js';
import { WarConfigProvider } from '../../components/button/features/config-provider.js';
import { isPlainObject, parseJsonAttr } from '../../components/button/button-layout.js';
import { getAttributeJson } from './get-attribute-json.js';
import type { WarButtonBreakpointMap, WarButtonBreakpoints, WarButtonDensity, WarButtonHitArea, WarButtonHitAreaPointer, WarButtonSize } from '../../components/button/button-layout.js';

/** Resolves the provider element config. */
export function resolveProviderElementConfig(
  target: WarButtonConfigDefaults,
  element: Element,
): void {
  const propObj = (element as Partial<WarConfigProvider>).button;
  const attrObj = parseJsonAttr(element.getAttribute('button'));
  const obj: WarButtonConfigDefaults | undefined = isPlainObject(propObj)
    ? propObj
    : isPlainObject(attrObj)
      ? attrObj
      : undefined;

  if (obj) {
    if (obj.size !== undefined) target.size = obj.size;
    if (obj.testIdAttribute !== undefined)
      target.testIdAttribute = obj.testIdAttribute;
    if (obj.density !== undefined) target.density = obj.density;
    if (obj.shape !== undefined) target.shape = obj.shape;
    if (obj.hitArea !== undefined) target.hitArea = obj.hitArea;
    if (obj.hitAreaPointer !== undefined)
      target.hitAreaPointer = obj.hitAreaPointer;
    if (obj.fullWidth !== undefined) target.fullWidth = obj.fullWidth;
    if (obj.contentAlign !== undefined) target.contentAlign = obj.contentAlign;
    if (obj.overflow !== undefined) target.overflow = obj.overflow;
    if (obj.breakpoints !== undefined) {
      target.breakpoints = { ...target.breakpoints, ...obj.breakpoints };
    }
    if (obj.containerBreakpoints !== undefined) {
      target.containerBreakpoints = {
        ...target.containerBreakpoints,
        ...obj.containerBreakpoints,
      };
    }
  }

  const attrSize = getAttributeJson<WarButtonSize>(element, 'size');
  if (attrSize !== undefined) target.size = attrSize;

  const attrDensity =
    getAttributeJson<WarButtonConfigDefaults['density']>(element, 'density') ??
    (element.getAttribute('data-war-density')?.trim() as
      WarButtonDensity | undefined);
  if (attrDensity !== undefined) target.density = attrDensity;

  const attrShape = getAttributeJson<WarButtonConfigDefaults['shape']>(
    element,
    'shape',
  );
  if (attrShape !== undefined) target.shape = attrShape;

  const attrHitArea = getAttributeJson<WarButtonHitArea>(element, 'hit-area');
  if (attrHitArea !== undefined) target.hitArea = attrHitArea;

  const attrHitPointer = element.getAttribute('hit-area-pointer')?.trim() as
    WarButtonHitAreaPointer | undefined;
  if (attrHitPointer) target.hitAreaPointer = attrHitPointer;

  if (element.hasAttribute('full-width')) {
    const rawFw = element.getAttribute('full-width')?.trim();
    const jsonFw = parseJsonAttr(rawFw ?? null);
    target.fullWidth =
      jsonFw !== undefined
        ? (jsonFw as boolean | WarButtonBreakpointMap<boolean>)
        : rawFw !== 'false';
  }

  const attrAlign = getAttributeJson<WarButtonConfigDefaults['contentAlign']>(
    element,
    'content-align',
  );
  if (attrAlign !== undefined) target.contentAlign = attrAlign;

  const attrOverflow = getAttributeJson<WarButtonConfigDefaults['overflow']>(
    element,
    'overflow',
  );
  if (attrOverflow !== undefined) target.overflow = attrOverflow;

  const attrBp = parseJsonAttr(element.getAttribute('breakpoints'));
  if (isPlainObject(attrBp)) {
    target.breakpoints = {
      ...target.breakpoints,
      ...(attrBp as WarButtonBreakpoints),
    };
  }

  const attrCbp = parseJsonAttr(element.getAttribute('container-breakpoints'));
  if (isPlainObject(attrCbp)) {
    target.containerBreakpoints = {
      ...target.containerBreakpoints,
      ...(attrCbp as WarButtonBreakpoints),
    };
  }
}
