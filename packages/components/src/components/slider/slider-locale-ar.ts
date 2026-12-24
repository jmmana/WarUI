import type { MessageCatalog } from '@warlockcode/warui-core';

/** Arabic texts of the slider. */
export const BUILTIN_AR: MessageCatalog = {
  sliderField: 'شريط التمرير',
  sliderReset: 'إعادة التعيين إلى {value}',
  sliderInvalidInput: 'أدخل قيمة صالحة.',
  sliderDisabled: 'معطّل',
  sliderReadOnly: 'للقراءة فقط',
  sliderDecrease: 'إنقاص',
  sliderIncrease: 'زيادة',
  sliderEmpty: 'لم يتم تحديد قيمة',
  sliderSelected: 'محدّد',
  sliderLoading: 'جارٍ الحفظ…',
  sliderRetry: 'إعادة المحاولة',
  sliderResetButton: 'إعادة تعيين',
  sliderMute: 'كتم الصوت',
  sliderUnmute: 'إلغاء كتم الصوت',
  sliderMuted: 'مكتوم',
  sliderLocaleChanged: 'تم تغيير اللغة إلى {locale}',
  sliderItemsCount: {
    type: 'plural',
    argument: 'count',
    variants: {
      '=0': 'لا توجد عناصر',
      one: 'عنصر واحد',
      two: 'عنصران',
      few: '# عناصر',
      many: '# عنصراً',
      other: '# عنصر',
    },
  },
  sliderHour: 'ساعة واحدة',
  sliderHours: '{count} ساعات',
  sliderMinute: 'دقيقة واحدة',
  sliderMinutes: '{count} دقائق',
  sliderSeconds: '{count} ثوانٍ',
  sliderSecond: 'ثانية واحدة',
};
