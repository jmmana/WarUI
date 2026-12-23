import type { MessageCatalog } from '@warlockcode/warui-core';

/** Japanese texts of the slider. */
export const BUILTIN_JA: MessageCatalog = {
  sliderField: 'スライダー',
  sliderReset: '{value} にリセット',
  sliderInvalidInput: '有効な値を入力してください。',
  sliderDisabled: '無効',
  sliderReadOnly: '読み取り専用',
  sliderDecrease: '減らす',
  sliderIncrease: '増やす',
  sliderEmpty: '値が選択されていません',
  sliderSelected: '選択済み',
  sliderLoading: '保存中…',
  sliderRetry: '再試行',
  sliderResetButton: 'リセット',
  sliderMute: 'ミュート',
  sliderUnmute: 'ミュート解除',
  sliderMuted: 'ミュート中',
  sliderLocaleChanged: '言語が {locale} に変更されました',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: { '=0': '項目なし', other: '# 件' },
  },
  sliderHour: '1 時間',
  sliderHours: '{count} 時間',
  sliderMinute: '1 分',
  sliderMinutes: '{count} 分',
  sliderSecond: '1 秒',
  sliderSeconds: '{count} 秒',
};
