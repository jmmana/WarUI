/** What each keyboard command does, for the shortcut reference. */
import type { WarDateTimePickerCommand } from './keymap.js';

export const shortcutDescriptions: Record<WarDateTimePickerCommand, string> = {
  previousDay: 'Previous day',
  nextDay: 'Next day',
  previousWeek: 'Previous week',
  nextWeek: 'Next week',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  weekStart: 'Start of the week',
  weekEnd: 'End of the week',
  monthStart: 'Start of the month',
  monthEnd: 'End of the month',
  select: 'Select the focused date',
  today: 'Today',
  clear: 'Clear the value',
  extendPreviousDay: 'Extend to the previous day',
  extendNextDay: 'Extend to the next day',
  extendPreviousWeek: 'Extend to the previous week',
  extendNextWeek: 'Extend to the next week',
  toggleDate: 'Add or remove the focused date',
};

export const shortcutDescriptionsEs: Record<WarDateTimePickerCommand, string> =
  {
    previousDay: 'Día anterior',
    nextDay: 'Día siguiente',
    previousWeek: 'Semana anterior',
    nextWeek: 'Semana siguiente',
    previousMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    previousYear: 'Año anterior',
    nextYear: 'Año siguiente',
    weekStart: 'Inicio de la semana',
    weekEnd: 'Fin de la semana',
    monthStart: 'Inicio del mes',
    monthEnd: 'Fin del mes',
    select: 'Elegir la fecha enfocada',
    today: 'Hoy',
    clear: 'Borrar el valor',
    extendPreviousDay: 'Extender hasta el día anterior',
    extendNextDay: 'Extender hasta el día siguiente',
    extendPreviousWeek: 'Extender hasta la semana anterior',
    extendNextWeek: 'Extender hasta la semana siguiente',
    toggleDate: 'Añadir o quitar la fecha enfocada',
  };
