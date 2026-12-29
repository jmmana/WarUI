/** The texts only the edit rules say, in every language the dashboard has. */
import { registerMessages } from '../../base/messages.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** The English texts of the edit rules. */
export const editingMessages = {
  dashEditOnCount: 'Edit mode on. Panels: {count}. Locked: {locked}.',
  dashEditOffCount: 'Edit mode off. Panels: {count}. Locked: {locked}.',
  dashDenied: 'Not allowed.',
  dashDeniedPanel: '{title}: not allowed.',
  dashDirty: 'Unsaved changes',
  dashClean: 'No unsaved changes',
  dashLockStatic: 'Static: does not move or make room',
  dashLockLocked: 'Locked: cannot move or resize',
  dashLockPosition: 'Locked: cannot move',
  dashLockSize: 'Locked: cannot resize',
  dashLockButton: 'Lock {title}',
  dashToolbar: 'Dashboard edit tools',
};
registerMessages('dashboard-layout', 'en', editingMessages);
registerMessages('dashboard-layout', 'es', {
  dashEditOnCount:
    'Modo edición activado. Paneles: {count}. Bloqueados: {locked}.',
  dashEditOffCount:
    'Modo edición desactivado. Paneles: {count}. Bloqueados: {locked}.',
  dashDenied: 'No permitido.',
  dashDeniedPanel: '{title}: no permitido.',
  dashDirty: 'Hay cambios sin guardar',
  dashClean: 'No hay cambios sin guardar',
  dashLockStatic: 'Fijo: no se mueve ni hace sitio',
  dashLockLocked: 'Bloqueado: no se puede mover ni cambiar de tamaño',
  dashLockPosition: 'Bloqueado: no se puede mover',
  dashLockSize: 'Bloqueado: no se puede cambiar de tamaño',
  dashLockButton: 'Bloquear {title}',
  dashToolbar: 'Herramientas de edición del tablero',
});

/** The members of the element that speak; `level` as its own announcements. */
export interface DashboardSpeaker {
  speak(message: string): void;
  handleAnnouncement?(message: string): string;
  text(key: string, values?: Record<string, string | number>): string;
}

/** The element as something that speaks and translates. */
export function getSpeaker(host: WarDashboardLayout): DashboardSpeaker {
  return host as unknown as DashboardSpeaker;
}
