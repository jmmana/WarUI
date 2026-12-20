import type { TransferDirection, WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { handleFilterOf } from './transfer-list-filter-state.js';
import type { TransferListHost } from './transfer-list-host.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { handleT } from './transfer-list-messages.js';
import { getIds, handleEntriesFor } from './transfer-list-model.js';
import { handleAllowed, handleMovable, handleSelectedMovable } from './transfer-list-move.js';
import { isRtl } from './transfer-list-theme.js';
import { handleVisible } from './transfer-list-visible-entries.js';

type ButtonIcon = string | WarTransferListTemplateResult;
type ButtonBody = { label: string; disabled: boolean; icon: ButtonIcon; run: () => void };
type ButtonDef = { id: string } & ButtonBody;

/** Checks whether a side has a movable entry, optionally only among filtered ones. */
function canMoveFrom(host: TransferListHost, side: string, isFiltered: boolean): boolean {
  return (isFiltered ? handleVisible(host, side) : handleEntriesFor(host, side)).some((e) => handleMovable(host, e));
}

/** Resolves the label of a built-in button. */
function resolveButtonLabel(host: TransferListHost, id: string, title: string): string {
  const base = host.buttonLabels?.[id] ?? handleT(host, id, { title });
  return host.buttonLabelTemplate ? host.buttonLabelTemplate({ id, title, label: base }) : base;
}

/** Builds a built-in button definition, or undefined for unknown ids. */
function createBuiltinButton(host: TransferListHost, id: string): ButtonBody | undefined {
  const vertical = host.orientation === 'vertical';
  const rtl = isRtl(host);
  const fwd = vertical ? '↓' : rtl ? '‹' : '›';
  const back = vertical ? '↑' : rtl ? '›' : '‹';
  const t = getIds(host)[0] ?? 'target';
  const to = id.endsWith('ToTarget');
  const dir: TransferDirection = to ? 'toTarget' : 'toSource';
  const from = to ? 'source' : t;
  const label = resolveButtonLabel(host, id, handleTitleOf(host, to ? t : 'source'));
  const blocked = host.disabled || !handleAllowed(host, dir);
  const icon = (fallback: string): ButtonIcon => handleIcon(host, id) ?? fallback;
  if (id.startsWith('moveAll'))
    return { label, icon: icon(to ? fwd + fwd : back + back), disabled: blocked || !canMoveFrom(host, from, false), run: () => void host.moveAll(dir, 'button') };
  if (id.startsWith('moveFiltered'))
    return {
      label,
      icon: icon(to ? fwd : back),
      disabled: blocked || handleFilterOf(host, from).trim() === '' || !canMoveFrom(host, from, true),
      run: () => void host.moveFiltered(dir, 'button'),
    };
  if (id === 'moveToTarget' || id === 'moveToSource')
    return {
      label,
      icon: icon(to ? fwd : back),
      disabled: blocked || !(handleSelectedMovable(host, from).length > 0),
      run: () => void host.moveSelected(dir, 'button'),
    };
  return undefined;
}

/** Resolves the ordered list of button ids or custom definitions. */
function resolveButtonIds(host: TransferListHost): NonNullable<TransferListHost['buttons']> {
  return (
    host.buttons ?? [
      ...(host.showMoveAll ? ['moveAllToTarget'] : []),
      'moveToTarget',
      'moveToSource',
      ...(host.showMoveAll ? ['moveAllToSource'] : []),
      ...(host.showMoveFiltered ? ['moveFilteredToTarget', 'moveFilteredToSource'] : []),
    ]
  );
}

/** Executes buttonDefs for WarTransferList. */
export function handleButtonDefs(host: TransferListHost): ButtonDef[] {
  const out: ButtonDef[] = [];
  for (const b of resolveButtonIds(host)) {
    if (typeof b === 'string') {
      const def = createBuiltinButton(host, b);
      if (!def || !handleAllowed(host, b.endsWith('ToTarget') || b === 'moveToTarget' ? 'toTarget' : 'toSource')) continue;
      out.push({ id: b, ...def });
    } else
      out.push({
        id: b.id,
        label: b.label,
        icon: b.icon ?? b.label.slice(0, 1),
        disabled: Boolean(b.isDisabled?.(host)) || host.disabled,
        run: () => b.onClick?.(host),
      });
  }
  return out;
}

/** Executes icon for WarTransferList. */
export function handleIcon(host: TransferListHost, id: string): string | WarTransferListTemplateResult | undefined {
  const alias: Record<string, string> = {
    moveToTarget: 'moveRight',
    moveToSource: 'moveLeft',
    moveAllToTarget: 'moveAllRight',
    moveAllToSource: 'moveAllLeft',
  };
  return host.icons?.[id] ?? host.icons?.[alias[id] ?? ''];
}

/** Executes iconSlot for WarTransferList. */
export function handleIconSlot(host: TransferListHost, id: string): string {
  const slots: Record<string, string> = {
    moveToTarget: 'move-right',
    moveToSource: 'move-left',
    moveAllToTarget: 'move-all-right',
    moveAllToSource: 'move-all-left',
  };
  return slots[id] ?? id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}
