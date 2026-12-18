import type * as Mask from './features/mask.js';
import { inPlaceEditorText, inPlaceEditorFormatPairs, inPlaceEditorFormatDuration, inPlaceEditorParsePairs, inPlaceEditorParseDuration, inPlaceEditorParseLocation, inPlaceEditorNormalizeUrl, inPlaceEditorSanitize } from './in-place-editor-model.js';
import { getInPlaceEditorHost } from './in-place-editor-host.js';
import { InPlaceEditorBaseAccessors } from './in-place-editor-base-accessors.js';

/** Conversion between the value and the draft of the in-place editor. */
export abstract class InPlaceEditorBaseDraft extends InPlaceEditorBaseAccessors {
  // Draft conversion ----------------------------------------------------------

  private toDraft(value: unknown): unknown {
    const host = getInPlaceEditorHost(this);
    switch (host.type) {
      case 'boolean':
      case 'switch':
        return Boolean(value);
      case 'rating':
        return Number(value) || 0;
      case 'tags':
      case 'list':
        return Array.isArray(value) ? [...(value as unknown[])] : [];
      case 'select':
        return host.multiple
          ? Array.isArray(value)
            ? [...(value as unknown[])]
            : []
          : inPlaceEditorText(value ?? '');
      case 'keyvalue':
        return inPlaceEditorFormatPairs(
          (value as Record<string, unknown>) ?? {},
        );
      case 'compound':
        return { ...(value as Record<string, unknown> | null) };
      case 'duration':
        return typeof value === 'number'
          ? inPlaceEditorFormatDuration(value)
          : '';
      case 'location': {
        const point = value as { lat: number; lng: number } | null;
        return point ? `${point.lat}, ${point.lng}` : '';
      }
      case 'custom':
        return value;
      default:
        return host.formatValue
          ? host.formatValue(value)
          : inPlaceEditorText(value);
    }
  }


  protected fromDraft(draft: unknown): unknown {
    const host = getInPlaceEditorHost(this);
    switch (host.type) {
      case 'number': {
        const text = inPlaceEditorText(draft).trim();
        return text === '' ? null : Number(text);
      }
      case 'range':
        return Number(draft);
      case 'keyvalue':
        return inPlaceEditorParsePairs(inPlaceEditorText(draft));
      case 'duration':
        return inPlaceEditorParseDuration(inPlaceEditorText(draft));
      case 'location':
        return inPlaceEditorParseLocation(inPlaceEditorText(draft));
      case 'url':
        return host.normalizeUrl
          ? (inPlaceEditorNormalizeUrl(
              inPlaceEditorText(draft),
              host.protocols,
            ) ?? inPlaceEditorText(draft))
          : draft;
      case 'richtext':
        return host.sanitize
          ? inPlaceEditorSanitize(inPlaceEditorText(draft), this.ownerDocument)
          : draft;
      case 'text':
      case 'textarea':
      case 'email':
      case 'tel':
      case 'secret':
      case 'address':
      case 'autocomplete': {
        let text = inPlaceEditorText(draft);
        if (host.trim) text = text.trim();
        if (host.mask && this.unmaskValue)
          text = this.feature<typeof Mask>('mask')?.unmask(text) ?? text;
        return host.parseValue ? host.parseValue(text) : text;
      }
      default:
        return host.parseValue && typeof draft === 'string'
          ? host.parseValue(draft)
          : draft;
    }
  }


  /** Saves the value without the mask characters. */
  unmaskValue = false;
}
