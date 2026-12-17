/** Reactive properties of the text area: size, toolbar, gutter, highlight and fullscreen. */
export const textAreaAppearanceProperties = {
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
  toolbarPosition: {
    type: String,
    attribute: 'toolbar-position',
    reflect: true,
  },
  clearable: { type: Boolean, reflect: true },
  copyButton: { type: Boolean, attribute: 'copy-button', reflect: true },
  scrollbar: { type: String, reflect: true },
  fullscreen: { type: Boolean, reflect: true },
  fullscreenOpen: {
    type: Boolean,
    attribute: 'fullscreen-open',
    reflect: true,
  },
  lineNumbers: { type: Boolean, attribute: 'line-numbers', reflect: true },
  gutterMarkers: { attribute: false },
  highlight: {
    converter: {
      fromAttribute(value: string | null) {
        if (value === null) return undefined;
        const trimmed = value.trim();
        if (trimmed === '' || trimmed === 'true') return true;
        if (trimmed === 'false') return false;
        if (trimmed.startsWith('[')) {
          try {
            return JSON.parse(trimmed) as unknown;
          } catch {
            return trimmed;
          }
        }
        return trimmed;
      },
    },
  },
};
