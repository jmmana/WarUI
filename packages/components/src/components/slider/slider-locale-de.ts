import type { MessageCatalog } from '@warlockcode/warui-core';

/** German texts of the slider. */
export const BUILTIN_DE: MessageCatalog = {
  sliderField: 'Schieberegler',
  sliderReset: 'Zurückgesetzt auf {value}',
  sliderInvalidInput: 'Geben Sie einen gültigen Wert ein.',
  sliderDisabled: 'Deaktiviert',
  sliderReadOnly: 'Schreibgeschützt',
  sliderDecrease: 'Verringern',
  sliderIncrease: 'Erhöhen',
  sliderEmpty: 'Kein Wert ausgewählt',
  sliderSelected: 'Ausgewählt',
  sliderLoading: 'Speichern…',
  sliderRetry: 'Erneut versuchen',
  sliderResetButton: 'Zurücksetzen',
  sliderMute: 'Stummschalten',
  sliderUnmute: 'Ton einschalten',
  sliderMuted: 'Stumm',
  sliderLocaleChanged: 'Sprache geändert zu {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: { '=0': 'Keine Elemente', one: '# Element', other: '# Elemente' },
  },
  sliderHour: '1 Stunde',
  sliderHours: '{count} Stunden',
  sliderMinute: '1 Minute',
  sliderMinutes: '{count} Minuten',
  sliderSecond: '1 Sekunde',
  sliderSeconds: '{count} Sekunden',
};
