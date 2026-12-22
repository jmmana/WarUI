import type {
  WarFileAction,
  WarFileItem,
  WarFilePermissions,
  WarFileProvider,
} from './file-manager-types.js';

/** The provider method each action needs when the provider lists the folders. */
const METHODS: Partial<Record<WarFileAction, keyof WarFileProvider>> = {
  download: 'download',
  rename: 'rename',
  move: 'move',
  copy: 'copy',
  delete: 'remove',
  'create-folder': 'createFolder',
  upload: 'upload',
};

const WRITES: readonly WarFileAction[] = [
  'rename',
  'move',
  'copy',
  'delete',
  'create-folder',
  'upload',
];

export interface PermissionContext {
  readOnly: boolean;
  permissions: WarFilePermissions | undefined;
  provider: WarFileProvider | undefined;
}

/** True when the manager offers the action at all. */
export function isOffered(
  context: PermissionContext,
  action: WarFileAction,
): boolean {
  if (context.readOnly && WRITES.includes(action)) return false;
  if (context.permissions?.[action] === false) return false;
  const method = METHODS[action];
  return !method || !context.provider?.list || !!context.provider[method];
}

/** True when the action is offered and every item allows it. */
export function isAllowed(
  context: PermissionContext,
  action: WarFileAction,
  items: readonly WarFileItem[],
): boolean {
  return (
    isOffered(context, action) &&
    items.every((item) => item.permissions?.[action] !== false)
  );
}
