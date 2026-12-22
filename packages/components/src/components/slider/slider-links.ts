import { handleEnqueueAnnouncement } from './slider-announce.js';
import { syncToLinked } from './slider-feedback.js';
import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { emitSliderEvent } from './slider-events.js';
import { formatExternalValue } from './slider-value.js';
import { getBounds } from './slider-option-getters.js';
import { getEffectivePrecision, getEffectiveStep } from './slider-scale-getters.js';
import { rebalanceLinkedValues, type LinkedPeerSpec } from './slider-model.js';
import { LINKED_SLIDER_GROUPS } from './slider-constants.js';
import type { WarSliderLinkUpdateDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes registerLinkGroup for the slider. */
export function syncRegisterLinkGroup(host: SliderHost): void {
  syncUnregisterLinkGroup(host);
  const rawGroup = host.link.trim();
  if (!rawGroup || !host.isConnected) return;
  const prefix = host.tagPrefix?.trim();
  const groupName = prefix ? `${prefix}:${rawGroup}` : rawGroup;
  const root = host.getRootNode();
  let rootMap = LINKED_SLIDER_GROUPS.get(root);
  if (!rootMap) {
    rootMap = new Map();
    LINKED_SLIDER_GROUPS.set(root, rootMap);
  }
  let set = rootMap.get(groupName);
  if (!set) {
    set = new Set();
    rootMap.set(groupName, set);
  }
  set.add(host);
  host.registeredLinkGroup = groupName;
  host.registeredLinkRoot = root;
}

/** Executes unregisterLinkGroup for the slider. */
export function syncUnregisterLinkGroup(host: SliderHost): void {
  if (!host.registeredLinkGroup || !host.registeredLinkRoot) return;
  const rootMap = LINKED_SLIDER_GROUPS.get(host.registeredLinkRoot);
  const set = rootMap?.get(host.registeredLinkGroup);
  if (set) {
    set.delete(host);
    if (set.size === 0) {
      rootMap?.delete(host.registeredLinkGroup);
    }
  }
  host.registeredLinkGroup = '';
  host.registeredLinkRoot = null;
}

/** Executes getLinkedPeers for the slider. */
export function getLinkedPeers(host: SliderHost): SliderHost[] {
  const rawGroup = host.link.trim();
  if (!rawGroup) return [];
  const prefix = host.tagPrefix?.trim();
  const groupName = prefix ? `${prefix}:${rawGroup}` : rawGroup;
  const root = host.registeredLinkRoot ?? host.getRootNode();
  const set = LINKED_SLIDER_GROUPS.get(root)?.get(groupName);
  if (!set) return [];
  const peers: SliderHost[] = [];
  for (const member of set) {
    if (member !== host && member.isConnected) {
      peers.push(member);
    }
  }
  return peers;
}

/** Executes computeLinkedRebalance for the slider. */
export function computeLinkedRebalance(host: SliderHost, desiredRaw: number): { activeValue: number; peerUpdates: Array<{ peer: SliderHost; value: number }>; constrained: boolean; } | null {
  const total = host.total;
  if (total === null || !Number.isFinite(total)) return null;
  const peers = host.getLinkedPeers();
  if (peers.length === 0) return null;

  const specs: LinkedPeerSpec[] = peers.map((peer) => {
    const b = getBounds(peer);
    return {
      value: peer.internalRaw,
      min: b.min,
      max: b.max,
      step: getEffectiveStep(peer),
      precision: getEffectivePrecision(peer),
      locked: peer.linkLocked || peer.disabled || peer.readOnly,
    };
  });

  const { min, max } = getBounds(host);
  const result = rebalanceLinkedValues(
    desiredRaw,
    min,
    max,
    getEffectiveStep(host),
    getEffectivePrecision(host),
    specs,
    total,
  );

  const peerUpdates = peers.map((peer, idx) => ({
    peer,
    value: result.peerValues[idx]!,
  }));

  return {
    activeValue: result.activeValue,
    peerUpdates,
    constrained: result.constrained,
  };
}

/** Executes applyLinkedPeerUpdates for the slider. */
export function applyLinkedPeerUpdates(host: SliderHost, updates: Array<{ peer: SliderHost; value: number }>,): void {
  const total = host.total;
  if (total === null || !Number.isFinite(total)) return;
  let isAnyChanged = false;
  const values: number[] = [host.internalRaw];

  for (const { peer, value } of updates) {
    values.push(value);
    if (Math.abs(peer.internalRaw - value) < 1e-9) continue;
    isAnyChanged = true;
    const prevExternal = peer.getValue();
    peer.isRebalancing = true;
    try {
      syncPeerValue(peer, value, prevExternal);
    } finally {
      peer.isRebalancing = false;
    }
  }

  if (isAnyChanged) {
    host.dispatchEvent(
      new CustomEvent<WarSliderLinkUpdateDetail>('war-slider-link-update', {
        detail: {
          link: host.link,
          total,
          values,
          constrained: host.linkMessage.length > 0,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (host.isConnected) {
      handleEnqueueAnnouncement(host, 
        'status',
        host.linkMessage ||
          host.getMessage('sliderLinkAdjusted', { total: String(total) }),
      );
    }
  }
}

/** Stores a rebalanced value on a linked peer and announces the sync change. */
function syncPeerValue(peer: SliderHost, value: number, prevExternal: string | number | Date) {
  peer.internalRaw = value;
  peer.hasExplicitValue = true;
  peer.value = formatExternalValue(peer, value);
  syncFormValue(peer);
  syncValidity(peer);
  syncHostAttrs(peer);
  syncToLinked(peer);
  peer.requestUpdate();
  emitSliderEvent(peer, 'war-slider-change', {
    value: peer.getValue(),
    rawValue: value,
    previousValue: prevExternal,
    programmatic: true,
    source: 'sync',
    cause: 'sync',
  });
}
