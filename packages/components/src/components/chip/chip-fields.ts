import type { Message } from '@warlockcode/warui-core';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

import { type WarChipColorAnalysis } from './chip-color.js';
import {
  CHIP_EVENT_LOG_LIMIT,
  ChipRingLog,
  type WarChipFeatureState,
  type WarChipLogEntry,
} from './chip-reliability.js';

import { chipMessages } from './chip-messages.js';
import { createChipId } from './chip-ids.js';

import { WarChipContentProperties } from './chip-properties-content.js';
import { getWarChipHost } from './chip-host.js';

import {
  handleChipPointerEnter,
  handleChipPointerLeave,
  handleChipPointerDown,
  handleChipOutsideTooltip,
  handleChipFocusIn,
  handleChipFocusOut,
} from './chip-tooltip.js';

import { handleChipRemove } from './chip-removal.js';
import {
  handleChipClick,
  handleChipKeydown,
  handleChipPin,
} from './chip-interaction.js';
import { handleChipCode } from './chip-code.js';
import { featureModule } from '../../base/features.js';
import type * as Menu from './features/menu-position.js';

/** Holds the internal state fields of the chip. */
export abstract class WarChipFields extends WarChipContentProperties {
  /** Scope attributes this chip wrote itself, so it never removes the page's own. */
  protected readonly managedScope = new Set<string>();

  protected internals: ElementInternals | undefined;

  protected readonly uid = createChipId();

  protected live: LiveRegionController | undefined;

  protected announceQueue: string[] = [];

  protected announceTimer: unknown;

  protected tooltipDismissed = false;

  protected hovered = false;

  protected touchTooltipOpen = false;

  protected tooltipTimer: unknown;

  protected tooltipPlacement: 'bottom' | 'top' = 'bottom';

  protected resolvedColor: WarChipColorAnalysis | undefined;

  protected baseline: Record<string, unknown> | undefined;

  protected readonly i18n = new LocalizeController(this, chipMessages);

  /** Valid entries of `messages`. */
  protected catalog: Readonly<Record<string, Message>> = {};

  protected loadedFor: string | undefined;

  protected announced: string | undefined;

  protected invalidCount = false;

  protected pendingFault: { source: string; error: unknown } | undefined;

  protected faultCount = 0;

  protected lastGoodLabel: string | undefined;

  protected lastGoodCountText: string | undefined;

  protected lastSize: { width: number; height: number } | undefined;

  protected partsObserved = false;

  protected stopVisible: (() => void) | undefined;

  protected stopSize: (() => void) | undefined;

  protected readonly heldChanges = new Map<PropertyKey, unknown>();

  protected readonly log = new ChipRingLog<WarChipLogEntry>(
    CHIP_EVENT_LOG_LIMIT,
  );

  protected readonly warnings = new ChipRingLog<string>(CHIP_EVENT_LOG_LIMIT);

  protected readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: WarChipFeatureState;
      loads: number;
      promise?: Promise<void>;
      result?: unknown;
    }
  >();

  protected readonly stats = {
    renders: 0,
    totalMs: 0,
    lastMs: 0,
    maxMs: 0,
    overBudget: 0,
    layoutReads: 0,
  };

  protected focused = false;

  protected readonly handlePointerEnter = (): void =>
    handleChipPointerEnter(getWarChipHost(this));

  protected readonly handlePointerLeave = (): void =>
    handleChipPointerLeave(getWarChipHost(this));

  protected readonly handlePointerDown = (event: PointerEvent): void =>
    handleChipPointerDown(getWarChipHost(this), event);

  protected readonly handleOutsideTooltip = (event: Event): void =>
    handleChipOutsideTooltip(getWarChipHost(this), event);

  protected readonly handleFocusIn = (): void =>
    handleChipFocusIn(getWarChipHost(this));

  protected readonly handleFocusOut = (): void =>
    handleChipFocusOut(getWarChipHost(this));

  protected removeTimer: unknown;

  protected wasInvalid: boolean | undefined;

  protected readonly handleClick = (event: MouseEvent): void =>
    handleChipClick(getWarChipHost(this), event);

  protected readonly handleRemove = (event: MouseEvent): void =>
    handleChipRemove(getWarChipHost(this), event);

  protected readonly handlePin = (event: MouseEvent): void =>
    handleChipPin(getWarChipHost(this), event);

  protected readonly handleOutsideClick = (event: Event): void =>
    featureModule<typeof Menu>(this, 'menuPosition')?.handleChipOutsideClick(
      getWarChipHost(this),
      event,
    );

  protected readonly handleMenuButtonClick = (): void =>
    handleChipCode<typeof Menu>(getWarChipHost(this), 'menuPosition', (code) =>
      code.handleChipMenuButtonClick(getWarChipHost(this)),
    );

  protected readonly handleMenuButtonKeydown = (event: KeyboardEvent): void =>
    handleChipCode<typeof Menu>(getWarChipHost(this), 'menuPosition', (code) =>
      code.handleChipMenuButtonKeydown(getWarChipHost(this), event),
    );

  /** Listens on the host: slotted items are light DOM children, so the events reach it in every engine. */
  protected readonly handleMenuKeydown = (event: KeyboardEvent): void =>
    featureModule<typeof Menu>(this, 'menuPosition')?.handleChipMenuKeydown(
      getWarChipHost(this),
      event,
    );

  protected readonly handleMenuClick = (event: MouseEvent): void =>
    featureModule<typeof Menu>(this, 'menuPosition')?.handleChipMenuClick(
      getWarChipHost(this),
      event,
    );

  protected readonly handleKeydown = (event: KeyboardEvent): void =>
    handleChipKeydown(getWarChipHost(this), event);
}
