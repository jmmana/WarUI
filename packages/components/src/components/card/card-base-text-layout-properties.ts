import type { PropertyDeclarations } from 'lit';
import { CardMediaPropertiesBase } from './card-base-media-properties.js';

/** Declares the line clamp, column, icon, avatar, alignment and size limit properties of the card. */
export class CardTextLayoutPropertiesBase extends CardMediaPropertiesBase {
  static override properties: PropertyDeclarations = {
    titleLines: { type: Number, attribute: 'title-lines' },
    bodyLines: { type: Number, attribute: 'body-lines' },
    lineClamp: { type: Number, attribute: 'line-clamp' },
    clampTitle: { type: Boolean, attribute: 'clamp-title' },
    clampExpandable: { type: Boolean, attribute: 'clamp-expandable' },
    bodyColumns: { type: Number, attribute: 'body-columns' },
    columnGap: { attribute: 'column-gap' },
    icon: {},
    avatar: {},
    avatarLabel: { attribute: 'avatar-label' },
    mediaHideBelow: { type: Number, attribute: 'media-hide-below' },
    mediaReplaceBelow: { type: Number, attribute: 'media-replace-below' },
    mediaWidth: { attribute: 'media-width' },
    stackBelow: { type: Number, attribute: 'stack-below' },
    align: { reflect: true },
    headerAlign: { attribute: 'header-align' },
    contentAlign: { attribute: 'content-align' },
    footerAlign: { attribute: 'footer-align' },
    actionsAlign: { attribute: 'actions-align' },
    verticalAlign: { attribute: 'vertical-align' },
    minWidth: { attribute: 'min-width' },
    maxWidth: { attribute: 'max-width' },
    minHeight: { attribute: 'min-height' },
    maxHeight: { attribute: 'max-height' },
    maxBodyHeight: { attribute: 'max-body-height' },
    bodyScroll: { type: Boolean, attribute: 'body-scroll', reflect: true },
  };

  declare titleLines: number;

  declare bodyLines: number;

  declare lineClamp: number;

  declare clampTitle: boolean;

  declare clampExpandable: boolean;

  declare bodyColumns: number;

  declare columnGap: string;

  declare icon: string;

  declare avatar: string;

  declare avatarLabel: string;

  declare mediaHideBelow: number;

  declare mediaReplaceBelow: number;

  declare mediaWidth: string;

  declare stackBelow: number;

  declare align: 'start' | 'center' | 'end' | '';

  declare headerAlign: 'start' | 'center' | 'end' | '';

  declare contentAlign: 'start' | 'center' | 'end' | '';

  declare footerAlign: 'start' | 'center' | 'end' | '';

  declare actionsAlign: 'start' | 'center' | 'end' | '';

  declare verticalAlign: 'start' | 'center' | 'end' | '';

  declare minWidth: string;

  declare maxWidth: string;

  declare minHeight: string;

  declare maxHeight: string;

  declare maxBodyHeight: string;

  declare bodyScroll: boolean;

  constructor() {
    super();
    this.titleLines = 0;
    this.bodyLines = 0;
    this.lineClamp = 0;
    this.clampTitle = false;
    this.clampExpandable = false;
    this.bodyColumns = 1;
    this.columnGap = '';
    this.icon = '';
    this.avatar = '';
    this.avatarLabel = '';
    this.mediaHideBelow = 0;
    this.mediaReplaceBelow = 0;
    this.mediaWidth = '';
    this.stackBelow = 0;
    this.align = '';
    this.headerAlign = '';
    this.contentAlign = '';
    this.footerAlign = '';
    this.actionsAlign = '';
    this.verticalAlign = '';
    this.minWidth = '';
    this.maxWidth = '';
    this.minHeight = '';
    this.maxHeight = '';
    this.maxBodyHeight = '';
    this.bodyScroll = false;
  }
}
