import type { PropertyDeclarations } from 'lit';
import { CardContentPropertiesBase } from './card-base-content-properties.js';

/** Declares the media source, ratio, fit, playback and track properties of the card. */
export class CardMediaPropertiesBase extends CardContentPropertiesBase {
  static override properties: PropertyDeclarations = {
    mediaPosition: { attribute: 'media-position', reflect: true },
    mediaRatio: { attribute: 'media-ratio' },
    mediaDecorative: { type: Boolean, attribute: 'media-decorative' },
    mediaLabel: { attribute: 'media-label' },
    mediaSrc: { attribute: 'media-src' },
    mediaSrcset: { attribute: 'media-srcset' },
    mediaSizes: { attribute: 'media-sizes' },
    mediaAlt: { attribute: 'media-alt' },
    mediaKind: { attribute: 'media-kind', reflect: true },
    objectFit: { attribute: 'object-fit', reflect: true },
    objectPosition: { attribute: 'object-position', reflect: true },
    lazyMedia: { type: Boolean, attribute: 'lazy-media', reflect: true },
    poster: {},
    autoplay: { type: Boolean, reflect: true },
    muted: { type: Boolean, reflect: true },
    mediaLoop: { type: Boolean, attribute: 'media-loop' },
    mediaControls: {
      attribute: 'media-controls',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    playOnHover: { type: Boolean, attribute: 'play-on-hover' },
    mediaTracks: { attribute: false },
  };

  declare mediaPosition: 'top' | 'start' | 'end' | 'bottom';

  declare mediaRatio: string;

  declare mediaDecorative: boolean;

  declare mediaLabel: string;

  declare mediaSrc: string;

  declare mediaSrcset: string;

  declare mediaSizes: string;

  declare mediaAlt: string;

  declare mediaKind: 'image' | 'video';

  declare objectFit: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down' | '';

  declare objectPosition: string;

  declare lazyMedia: boolean;

  declare poster: string;

  declare autoplay: boolean;

  declare muted: boolean;

  declare mediaLoop: boolean;

  declare mediaControls: boolean;

  declare playOnHover: boolean;

  declare mediaTracks: Array<{
    src: string;
    kind?: 'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata';
    srclang?: string;
    label?: string;
    default?: boolean;
  }>;

  constructor() {
    super();
    this.mediaPosition = 'top';
    this.mediaRatio = '';
    this.mediaDecorative = false;
    this.mediaLabel = '';
    this.mediaSrc = '';
    this.mediaSrcset = '';
    this.mediaSizes = '';
    this.mediaAlt = '';
    this.mediaKind = 'image';
    this.objectFit = '';
    this.objectPosition = '';
    this.lazyMedia = false;
    this.poster = '';
    this.autoplay = false;
    this.muted = false;
    this.mediaLoop = false;
    this.mediaControls = true;
    this.playOnHover = false;
    this.mediaTracks = [];
  }
}
