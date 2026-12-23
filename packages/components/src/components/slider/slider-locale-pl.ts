import type { MessageCatalog } from '@warlockcode/warui-core';

/** Polish texts of the slider. */
export const BUILTIN_PL: MessageCatalog = {
  sliderField: 'Suwak',
  sliderReset: 'Przywrócono {value}',
  sliderInvalidInput: 'Wprowadź prawidłową wartość.',
  sliderDisabled: 'Wyłączony',
  sliderReadOnly: 'Tylko do odczytu',
  sliderDecrease: 'Zmniejsz',
  sliderIncrease: 'Zwiększ',
  sliderEmpty: 'Nie wybrano wartości',
  sliderSelected: 'Wybrano',
  sliderLoading: 'Zapisywanie…',
  sliderRetry: 'Ponów',
  sliderResetButton: 'Resetuj',
  sliderMute: 'Wycisz',
  sliderUnmute: 'Wyłącz wyciszenie',
  sliderMuted: 'Wyciszony',
  sliderLocaleChanged: 'Zmieniono język na {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: {
      '=0': 'Brak elementów',
      one: '# element',
      few: '# elementy',
      many: '# elementów',
      other: '# elementu',
    },
  },
  sliderHour: '1 godzina',
  sliderHours: '{count} godz.',
  sliderMinute: '1 minuta',
  sliderMinutes: '{count} min.',
  sliderSecond: '1 sekunda',
  sliderSeconds: '{count} sek.',
};
