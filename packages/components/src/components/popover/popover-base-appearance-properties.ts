import type { PropertyDeclarations } from 'lit';


import { type WarPopoverVariant, type WarPopoverPicker, type WarPopoverElevation, type WarPopoverSeverity, type WarPopoverShape, type WarPopoverTheme, type WarPopoverMotion, type WarPopoverStep } from './popover-types.js';
import { WarPopoverBaseLocaleProperties } from './popover-base-locale-properties.js';

/** Variant, picker, tone, shape, theme and text properties of the popover. */
export abstract class WarPopoverBaseAppearanceProperties extends WarPopoverBaseLocaleProperties {
  static override properties: PropertyDeclarations = {
    variant: { reflect: true },
    autoClose: { type: Number, attribute: 'auto-close' },
    steps: { attribute: false },
    stepIndex: { type: Number, attribute: 'step-index' },
    picker: {},
    value: {},
    validationMessages: { attribute: false },
    name: { reflect: true },
    elevation: {},
    severity: {},
    icon: {},
    avatar: {},
    badge: {},
    tone: {},
    fadeEdges: { type: Boolean, attribute: 'fade-edges' },
    shape: {},
    motion: { reflect: true },
    theme: { reflect: true },
    printMode: { reflect: true, attribute: 'print-mode' },
    inline: { type: Boolean, reflect: true },
    label: {},
    description: {},
  };

  declare variant: WarPopoverVariant;
  declare autoClose: number;
  declare steps: readonly WarPopoverStep[] | undefined;
  declare stepIndex: number;
  declare picker: WarPopoverPicker;
  declare value: string;
  declare validationMessages: readonly string[] | undefined;
  declare name: string;
  declare elevation: WarPopoverElevation;
  declare severity: WarPopoverSeverity;
  declare icon: string;
  declare avatar: string;
  declare badge: string;
  declare tone: 'default' | 'inverted';
  declare fadeEdges: boolean;
  declare shape: WarPopoverShape;
  declare motion: WarPopoverMotion;
  declare theme: WarPopoverTheme;
  declare printMode: 'default' | 'note' | 'hidden';
  /** Part of the page flow instead of floating, for print and galleries. */
    declare inline: boolean;
  declare label: string;
  declare description: string;

  /** Sets the appearance properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
      variant: 'default',
      autoClose: 0,
      stepIndex: 0,
      picker: 'none',
      value: '',
      name: '',
      elevation: 'default',
      severity: 'none',
      icon: '',
      avatar: '',
      badge: '',
      tone: 'default',
      fadeEdges: false,
      shape: 'rounded',
      motion: 'auto',
      theme: 'auto',
      printMode: 'default',
      inline: false,
      label: '',
      description: '',
    } satisfies Partial<Record<string, unknown>>);
  }
}
