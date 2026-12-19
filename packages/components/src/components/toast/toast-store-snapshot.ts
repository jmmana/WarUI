import type { WarToastTypeName } from './toast-store-types.js';
import { getNextToastSequence } from './toast-registry.js';
import { applyCompat } from './toast-deprecations.js';
import { warnToast } from './toast-warnings.js';
import type { WarToastContent } from './toast-store-types.js';
import type { WarToastClose, WarToastHandle, WarToastOptions, WarToastPatch, WarToastSnapshot } from './toast-store-options.js';
import type { Item } from './toast-store-config.js';
import { clampProgress, cleanToastText, customTypes, groupsOf, normalizeType, tokenStyle } from './toast-registry.js';
import type { ToasterStoreHost } from './toast-store-host.js';
import type { ToasterStore } from './toast-store-class.js';

/** Executes show for ToasterStore. */

/** Builds the primary identity and content fields of an initial toast snapshot. */
function createInitialSnapshotBase(host: ToasterStoreHost, id: string, message: WarToastContent, options: WarToastOptions, type: WarToastTypeName, definition: ReturnType<typeof customTypes.get>, closed: Promise<WarToastClose>) {
  return {
    id,
    message,
    description: options.description,
    iconMirror: options.iconMirror,
    iconDirectional: options.iconDirectional,
    contentDir: options.contentDir,
    chromeDir: options.chromeDir,
    writingMode: options.writingMode,
    textOrientation: options.textOrientation,
    timestamp:
      options.timestamp === undefined ? undefined : Number(options.timestamp),
    showRelativeTime: options.showRelativeTime,
    relativeTimeStyle: options.relativeTimeStyle,
    render: host.rendererFor(options),
    headless: options.headless,
    renderActions: options.renderActions,
    header: options.header,
    footer: options.footer,
    type,
    state: 'queued' as const,
    duration: host.durationFor(type, options, message),
    icon: options.icon ?? definition?.icon,
    action: options.action,
    actions: options.actions,
    data: options.data,
  };
}

/** Builds the frozen initial WarToastSnapshot for a newly created toast. */
export function createInitialToastSnapshot(host: ToasterStoreHost, id: string, message: WarToastContent, options: WarToastOptions, type: WarToastTypeName, definition: ReturnType<typeof customTypes.get>, closed: Promise<WarToastClose>): WarToastSnapshot {
  return Object.freeze({
    ...createInitialSnapshotBase(host, id, message, options, type, definition, closed),
    input: options.input,
    closeButton: options.closeButton,
    dismissOnClick: options.dismissOnClick,
    politeness: options.politeness ?? definition?.politeness,
    role: options.role,
    closeLabel: options.closeLabel,
    variant: options.variant,
    titleTag: options.titleTag,
    avatar: options.avatar,
    lines: options.lines,
    expandable: options.expandable,
    progressValue: clampProgress(options.progressValue),
    dir: options.dir,
    lang: options.lang,
    className: options.className,
    style:
      [tokenStyle(definition?.tokens), options.style]
        .filter(Boolean)
        .join(';') || undefined,
    groups: groupsOf(options.group),
    groupId: options.groupId,
    persist: options.persist,
    routeScope: options.routeScope,
    namespace: options.namespace,
    priority: options.priority ?? 0,
    count: 1,
  });
}

/** Builds the primary updated fields of a patched toast snapshot. */
function createPatchedSnapshotBase(host: ToasterStoreHost, item: Item, previous: WarToastSnapshot, patch: WarToastPatch, mode: WarToastOptions, type: WarToastTypeName, retime: boolean) {
  return {
    ...previous,
    type,
    message: patch.message ?? previous.message,
    description:
      'description' in patch ? patch.description : previous.description,
    icon: 'icon' in patch ? patch.icon : previous.icon,
    action: 'action' in patch ? patch.action : previous.action,
    groups: 'group' in patch ? groupsOf(patch.group) : previous.groups,
    groupId: 'groupId' in patch ? patch.groupId : previous.groupId,
    persist: 'persist' in patch ? patch.persist : previous.persist,
    routeScope:
      'routeScope' in patch ? patch.routeScope : previous.routeScope,
    namespace: 'namespace' in patch ? patch.namespace : previous.namespace,
    priority: patch.priority ?? previous.priority,
    actions: 'actions' in patch ? patch.actions : previous.actions,
    data: 'data' in patch ? patch.data : previous.data,
    iconMirror: patch.iconMirror ?? previous.iconMirror,
    iconDirectional: patch.iconDirectional ?? previous.iconDirectional,
    contentDir: patch.contentDir ?? previous.contentDir,
    chromeDir: patch.chromeDir ?? previous.chromeDir,
    writingMode: patch.writingMode ?? previous.writingMode,
    textOrientation: patch.textOrientation ?? previous.textOrientation,
    timestamp:
      'timestamp' in patch
        ? patch.timestamp === undefined
          ? undefined
          : Number(patch.timestamp)
        : previous.timestamp,
    showRelativeTime: patch.showRelativeTime ?? previous.showRelativeTime,
    relativeTimeStyle: patch.relativeTimeStyle ?? previous.relativeTimeStyle,
    render:
      'render' in patch || 'template' in patch
        ? host.rendererFor(patch)
        : previous.render,
  };
}

/** Builds the merged WarToastSnapshot for ToasterStore.update. */
export function createPatchedToastSnapshot(host: ToasterStoreHost, item: Item, previous: WarToastSnapshot, patch: WarToastPatch, mode: WarToastOptions, type: WarToastTypeName, retime: boolean): WarToastSnapshot {
  return {
    ...createPatchedSnapshotBase(host, item, previous, patch, mode, type, retime),
    headless: patch.headless ?? previous.headless,
    renderActions: patch.renderActions ?? previous.renderActions,
    header: 'header' in patch ? patch.header : previous.header,
    footer: 'footer' in patch ? patch.footer : previous.footer,
    input: 'input' in patch ? patch.input : previous.input,
    closeButton: patch.closeButton ?? previous.closeButton,
    dismissOnClick: patch.dismissOnClick ?? previous.dismissOnClick,
    politeness: patch.politeness ?? previous.politeness,
    role: patch.role ?? previous.role,
    closeLabel: patch.closeLabel ?? previous.closeLabel,
    variant: patch.variant ?? previous.variant,
    titleTag: patch.titleTag ?? previous.titleTag,
    avatar: 'avatar' in patch ? patch.avatar : previous.avatar,
    lines: 'lines' in patch ? patch.lines : previous.lines,
    expandable: patch.expandable ?? previous.expandable,
    progressValue:
      'progressValue' in patch
        ? clampProgress(patch.progressValue)
        : previous.progressValue,
    dir: patch.dir ?? previous.dir,
    lang: patch.lang ?? previous.lang,
    className: patch.className ?? previous.className,
    style: patch.style ?? previous.style,
    duration: retime
      ? host.durationFor(
          type,
          item.options,
          patch.message ?? previous.message,
        )
      : previous.duration,
  };
}
