import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseToolbarProperties } from './text-area-base-toolbar-properties.js';

/** Size, density, variant and toolbar properties of the text area.
 *
 * @attr {'sm' | 'md' | 'lg'} size - Field size preset (`sm`, `md`, `lg`).
 * @attr {'comfortable' | 'compact'} density - Vertical and control spacing density.
 * @attr {'outlined' | 'filled' | 'underline' | 'borderless'} variant - Visual surface and border style.
 * @attr {string} toolbar - Data-driven toolbar items or configuration (`header`, `footer`, `both`, or JSON).
 */
export abstract class TextAreaBaseSizeProperties extends TextAreaBaseToolbarProperties {
  static override properties: PropertyDeclarations = {
    size: { type: String, reflect: true },

    density: { type: String, reflect: true },

    variant: { type: String, reflect: true },

    toolbar: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null) return undefined;
          const trimmed = value.trim();
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'false') return false;
          if (
            trimmed === 'header' ||
            trimmed === 'footer' ||
            trimmed === 'both'
          ) {
            return trimmed;
          }
          if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as unknown;
            } catch {
              return undefined;
            }
          }
          return true;
        },
      },
    },
  };

  declare size: 'sm' | 'md' | 'lg';

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare variant: 'outlined' | 'filled' | 'underline' | 'borderless';

  declare toolbar:
    | readonly {
        id: string;
        label: string;
        icon?: string;
        text?: string;
        kind?: 'button' | 'toggle' | 'divider' | 'label';
        pressed?: boolean;
        disabled?: boolean;
        shortcut?: string;
        action?:
          | 'bold'
          | 'italic'
          | 'code'
          | 'link'
          | 'clear'
          | 'copy'
          | 'fullscreen'
          | 'undo'
          | 'redo'
          | 'find'
          | 'custom';
        onClick?: (area: unknown) => void;
      }[]
    | {
        position?: 'header' | 'footer' | 'both';
        items?: readonly {
          id: string;
          label: string;
          icon?: string;
          text?: string;
          kind?: 'button' | 'toggle' | 'divider' | 'label';
          pressed?: boolean;
          disabled?: boolean;
          shortcut?: string;
          action?:
            | 'bold'
            | 'italic'
            | 'code'
            | 'link'
            | 'clear'
            | 'copy'
            | 'fullscreen'
            | 'undo'
            | 'redo'
            | 'find'
            | 'custom';
          onClick?: (area: unknown) => void;
        }[];
        footerItems?: readonly {
          id: string;
          label: string;
          icon?: string;
          text?: string;
          kind?: 'button' | 'toggle' | 'divider' | 'label';
          pressed?: boolean;
          disabled?: boolean;
          shortcut?: string;
          action?:
            | 'bold'
            | 'italic'
            | 'code'
            | 'link'
            | 'clear'
            | 'copy'
            | 'fullscreen'
            | 'undo'
            | 'redo'
            | 'find'
            | 'custom';
          onClick?: (area: unknown) => void;
        }[];
      }
    | boolean
    | 'header'
    | 'footer'
    | 'both'
    | undefined;

  constructor() {
    super();
    this.size = 'md';
    this.density = 'comfortable';
    this.variant = 'outlined';
    this.toolbar = undefined;
  }

}
