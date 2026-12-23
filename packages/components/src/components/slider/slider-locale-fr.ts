import type { MessageCatalog } from '@warlockcode/warui-core';

/** French texts of the slider. */
export const BUILTIN_FR: MessageCatalog = {
  sliderField: 'Curseur',
  sliderReset: 'Réinitialisé à {value}',
  sliderInvalidInput: 'Saisissez une valeur valide.',
  sliderDisabled: 'Désactivé',
  sliderReadOnly: 'Lecture seule',
  sliderDecrease: 'Diminuer',
  sliderIncrease: 'Augmenter',
  sliderEmpty: 'Aucune valeur sélectionnée',
  sliderSelected: 'Sélectionné',
  sliderLoading: 'Enregistrement…',
  sliderRetry: 'Réessayer',
  sliderResetButton: 'Réinitialiser',
  sliderMute: 'Couper le son',
  sliderUnmute: 'Activer le son',
  sliderMuted: 'Muet',
  sliderLocaleChanged: 'Langue changée en {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: { '=0': 'Aucun élément', one: '# élément', other: '# éléments' },
  },
  sliderHours: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# heure', other: '# heures' },
  },
  sliderMinutes: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# minute', other: '# minutes' },
  },
  sliderSeconds: {
    type: 'plural',
    argument: 'count',
    variants: { one: '# seconde', other: '# secondes' },
  },
  sliderHour: '1 heure',
  sliderMinute: '1 minute',
  sliderSecond: '1 seconde',
};
