import { DEFAULT_MAX_VERSIONS } from './text-area-collaboration-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseTransformProperties } from './text-area-base-transform-properties.js';

/** Annotation, version, cursor and remote change properties of the text area.
 *
 * @attr {boolean} annotatable - Enables adding comments/annotations on selected text.
 * @attr {boolean} version-history - Enables the revision history and local diff viewer.
 * @attr {number} max-versions - Maximum number of saved versions retained locally.
 */
export abstract class TextAreaBaseAnnotationProperties extends TextAreaBaseTransformProperties {
  static override properties: PropertyDeclarations = {
    annotations: { attribute: false },

    annotatable: { type: Boolean, reflect: true },

    versions: { attribute: false },

    versionHistory: {
      type: Boolean,
      attribute: 'version-history',
      reflect: true,
    },

    maxVersions: { type: Number, attribute: 'max-versions' },

    cursors: { attribute: false },

    remoteChange: { attribute: false },
  };

  declare annotations: readonly {
    id: string;
    start: number;
    end: number;
    quote?: string;
    author?: string;
    body: string;
    createdAt?: string | number;
    resolved?: boolean;
    replies?: readonly {
      id: string;
      author?: string;
      body: string;
      createdAt?: string | number;
    }[];
  }[];

  declare annotatable: boolean;

  declare versions: readonly {
    id: string;
    value: string;
    label?: string;
    author?: string;
    timestamp: number;
  }[];

  declare versionHistory: boolean;

  declare maxVersions: number;

  declare cursors: readonly {
    id: string;
    name: string;
    index: number;
    selectionEnd?: number;
    tone?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning';
  }[];

  declare remoteChange:
    | {
        id?: string;
        start: number;
        end: number;
        text: string;
        author?: string;
        value?: string;
      }
    | undefined;

  constructor() {
    super();
    this.annotations = [];
    this.annotatable = false;
    this.versions = [];
    this.versionHistory = false;
    this.maxVersions = DEFAULT_MAX_VERSIONS;
    this.cursors = [];
    this.remoteChange = undefined;
  }

}
