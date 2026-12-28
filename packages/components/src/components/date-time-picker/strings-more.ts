/** Messages for errors, limits and dialogs; `strings.ts` adds them to its catalogs. */
import {
  shortcutDescriptions,
  shortcutDescriptionsEs,
} from './strings-shortcuts.js';

/** The `shortcut.<command>` keys of a catalog. */
function getShortcutKeys(texts: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(texts).map(([command, text]) => [
      `shortcut.${command}`,
      text,
    ]),
  );
}

export const moreEn: Record<string, string> = {
  previousTarget: 'Previous month, {month}',
  nextTarget: 'Next month, {month}',
  calendar: 'Calendar',
  beforeMin: 'Before the earliest date',
  afterMax: 'After the latest date',
  earliest: 'Earliest available month',
  latest: 'Latest available month',
  date: 'Date',
  dateUnavailable: 'Unavailable',
  noDateThere: 'No available date in that direction',
  jumpMiss: '{year} is not available',
  discardPrompt: 'Discard your changes?',
  discard: 'Discard',
  keepEditing: 'Keep editing',
  rangeAdjusted: 'The end was moved to {end}: {first} is not available',
  rangeEndCleared: 'End time cleared: no end time fits after this start.',
  rangeEndpoint: 'Range end to edit',
  shortcutHelp: 'Keyboard shortcuts',
  clockHourValue: "{hour} o'clock",
  ...getShortcutKeys(shortcutDescriptions),
};

export const moreEs: Record<string, string> = {
  previousTarget: 'Mes anterior, {month}',
  nextTarget: 'Mes siguiente, {month}',
  checking: 'Comprobando esta hora…',
  clock: 'Reloj',
  decrease: 'Disminuir {unit}',
  emptySegment: 'Vacío',
  hours: 'Horas',
  hoursSpoken: '{n} horas',
  increase: 'Aumentar {unit}',
  minutes: 'Minutos',
  minutesSpoken: '{n} minutos',
  noOptions: 'No hay horas disponibles',
  now: 'Ahora',
  period: 'Periodo',
  retry: 'Reintentar',
  seconds: 'Segundos',
  secondsSpoken: '{n} segundos',
  time: 'Hora',
  timeSlots: 'Franjas horarias',
  timeView: 'Vista de hora',
  useClock: 'Usar el reloj',
  useTextInput: 'Escribir la hora',
  calendar: 'Calendario',
  beforeMin: 'Antes de la primera fecha',
  afterMax: 'Después de la última fecha',
  earliest: 'Primer mes disponible',
  latest: 'Último mes disponible',
  date: 'Fecha',
  dateUnavailable: 'No disponible',
  noDateThere: 'No hay fechas disponibles en esa dirección',
  jumpMiss: '{year} no está disponible',
  discardPrompt: '¿Descartar los cambios?',
  discard: 'Descartar',
  keepEditing: 'Seguir editando',
  rangeAdjusted: 'El final pasó al {end}: el {first} no está disponible',
  rangeEndCleared:
    'Hora final borrada: ninguna hora final cabe después de este inicio.',
  rangeEndpoint: 'Extremo del rango a editar',
  shortcutHelp: 'Atajos de teclado',
  clockHourValue: '{hour} en punto',
  ...getShortcutKeys(shortcutDescriptionsEs),
};
