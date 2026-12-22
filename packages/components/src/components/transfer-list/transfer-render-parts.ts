import type { WarTransferList } from './war-transfer-list.js';

import { type WarTransferListTemplateResult, type TransferDirection } from './transfer-types.js';

import { getEntriesFor } from './transfer-entries.js';

import { getSideFilter, isRtlList } from './transfer-view.js';

import { getVisibleEntries } from './transfer-visible.js';

import { isMovable, getSideTitle, getTranslation } from './transfer-locale.js';

import { isDirectionAllowed } from './transfer-selection.js';

import { getSelectedMovable } from './transfer-commit.js';

import { applyMoveSelected, applyMoveAll, applyMoveFiltered } from './transfer-move-actions.js';
import type { WarTransferListHost } from './transfer-host.js';


/** Gets icon. */
export function getIcon(host: WarTransferListHost, id: string): string | WarTransferListTemplateResult | undefined {
    const alias: Record<string, string> = {
      moveToTarget: 'moveRight',
      moveToSource: 'moveLeft',
      moveAllToTarget: 'moveAllRight',
      moveAllToSource: 'moveAllLeft',
    };
    return host.icons?.[id] ?? host.icons?.[alias[id] ?? ''];
  }

/** Gets icon slot. */
export function getIconSlot(host: WarTransferListHost, id: string): string {
    const slots: Record<string, string> = {
      moveToTarget: 'move-right',
      moveToSource: 'move-left',
      moveAllToTarget: 'move-all-right',
      moveAllToSource: 'move-all-left',
    };
    return slots[id] ?? id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  }

type ButtonDefinition = {
  id: string;
  label: string;
  disabled: boolean;
  icon: string | WarTransferListTemplateResult;
  run: () => void;
};

/** Tells whether one side has an item a move button can take. */
function isSideMovable(host: WarTransferListHost, side: string, filtered: boolean): boolean {
    return (filtered ? getVisibleEntries(host, side) : getEntriesFor(host, side)).some((e) =>
      isMovable(host, e),
    );
  }

/** Gets one built-in move button by id; `t` is the first target list. */
function getBuiltinButton(host: WarTransferListHost, id: string, t: string): Omit<ButtonDefinition, 'id'> | undefined {
    const vertical = host.orientation === 'vertical';
    const rtl = isRtlList(host);
    const to = id.endsWith('ToTarget');
    const dir: TransferDirection = to ? 'toTarget' : 'toSource';
    const from = to ? 'source' : t;
    const title = getSideTitle(host, to ? t : 'source');
    const base = host.buttonLabels?.[id] ?? getTranslation(host, id, { title });
    const label = host.buttonLabelTemplate
      ? host.buttonLabelTemplate({ id, title, label: base })
      : base;
    const blocked = host.disabled || !isDirectionAllowed(host, dir);
    const arrow = to ? (vertical ? '↓' : rtl ? '‹' : '›') : vertical ? '↑' : rtl ? '›' : '‹';
    if (id.startsWith('moveAll'))
      return {
        label,
        icon: getIcon(host, id) ?? arrow + arrow,
        disabled: blocked || !isSideMovable(host, from, false),
        run: () => void applyMoveAll(host, dir, 'button'),
      };
    if (id.startsWith('moveFiltered'))
      return {
        label,
        icon: getIcon(host, id) ?? arrow,
        disabled: blocked || getSideFilter(host, from).trim() === '' || !isSideMovable(host, from, true),
        run: () => void applyMoveFiltered(host, dir, 'button'),
      };
    if (id === 'moveToTarget' || id === 'moveToSource')
      return {
        label,
        icon: getIcon(host, id) ?? arrow,
        disabled: blocked || getSelectedMovable(host, from).length === 0,
        run: () => void applyMoveSelected(host, dir, 'button'),
      };
    return undefined;
  }

/** Gets button definitions. */
export function getButtonDefinitions(host: WarTransferListHost): ButtonDefinition[] {
    const t = host.ids[0] ?? 'target';
    const ids = host.buttons ?? [
      ...(host.showMoveAll ? ['moveAllToTarget'] : []),
      'moveToTarget',
      'moveToSource',
      ...(host.showMoveAll ? ['moveAllToSource'] : []),
      ...(host.showMoveFiltered
        ? ['moveFilteredToTarget', 'moveFilteredToSource']
        : []),
    ];
    const out: ButtonDefinition[] = [];
    for (const b of ids) {
      if (typeof b === 'string') {
        const def = getBuiltinButton(host, b, t);
        if (!def) continue;
        if (
          !isDirectionAllowed(host, b.endsWith('ToTarget') || b === 'moveToTarget'
              ? 'toTarget'
              : 'toSource',
          )
        )
          continue;
        out.push({ id: b, ...def });
      } else
        out.push({
          id: b.id,
          label: b.label,
          icon: b.icon ?? b.label.slice(0, 1),
          disabled: Boolean(b.isDisabled?.(host as unknown as WarTransferList)) || host.disabled,
          run: () => b.onClick?.(host as unknown as WarTransferList),
        });
    }
    return out;
  }
