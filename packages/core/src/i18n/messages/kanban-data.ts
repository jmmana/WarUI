// Texts of the kanban that only its lazy code reads, so that they stay out
// of the first download.
export const en = {
  kanbanCreateFailed: "Couldn't add card {title}",
  kanbanColumnShown: 'Column {column} added.',
  kanbanColumnHidden: 'Column {column} removed.',
  kanbanColumnReadOnly: 'This column is computed, so cards cannot be moved into it.',
  kanbanMoveRefused: 'Move not allowed: {reason}',
  kanbanChangeRefused: 'Not allowed: {reason}',
  kanbanReverted: 'Changes reverted: {cause}',
  kanbanBoardUpdated: 'Board updated: {summary}',
  kanbanUpdatedRemotely: 'Updated remotely',
};

export const es: typeof en = {
  kanbanCreateFailed: 'No se pudo añadir la tarjeta {title}',
  kanbanColumnShown: 'Columna {column} añadida.',
  kanbanColumnHidden: 'Columna {column} quitada.',
  kanbanColumnReadOnly: 'Esta columna es calculada: no se pueden mover tarjetas a ella.',
  kanbanMoveRefused: 'Movimiento no permitido: {reason}',
  kanbanChangeRefused: 'No permitido: {reason}',
  kanbanReverted: 'Cambios revertidos: {cause}',
  kanbanBoardUpdated: 'Tablero actualizado: {summary}',
  kanbanUpdatedRemotely: 'Actualizado desde otro lugar',
};
