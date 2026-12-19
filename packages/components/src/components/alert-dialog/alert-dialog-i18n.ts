export interface WarAlertDialogLabels {
  confirm: string;
  handleCancel: string;
  close: string;
  back: string;
  next: string;
  type: string;
  undo: string;
  done: string;
  working: string;
  failed: string;
  item: string;
  items: string;
  seconds: string;
  details: string;
}

const row = (text: string): WarAlertDialogLabels => {
  const [
    confirm,
    cancel,
    close,
    back,
    next,
    type,
    undo,
    done,
    working,
    failed,
    item,
    items,
    seconds,
    details,
  ] = text.split('|') as string[] & { length: 14 };
  return {
    confirm,
    handleCancel: cancel,
    close,
    back,
    next,
    type,
    undo,
    done,
    working,
    failed,
    item,
    items,
    seconds,
    details,
  } as WarAlertDialogLabels;
};

const dictionary: Record<string, WarAlertDialogLabels> = {
  en: row(
    'Confirm|Cancel|Close|Back|Next|Type {text} to confirm|Undo|Done.|Working…|Something went wrong.|{count} item|{count} items|Closes in {count} s|Technical details',
  ),
  es: row(
    'Confirmar|Cancelar|Cerrar|Atrás|Siguiente|Escribe {text} para confirmar|Deshacer|Hecho.|Procesando…|Algo salió mal.|{count} elemento|{count} elementos|Se cierra en {count} s|Detalles técnicos',
  ),
  fr: row(
    'Confirmer|Annuler|Fermer|Retour|Suivant|Saisissez {text} pour confirmer|Annuler l’action|Terminé.|En cours…|Une erreur est survenue.|{count} élément|{count} éléments|Fermeture dans {count} s|Détails techniques',
  ),
  de: row(
    'Bestätigen|Abbrechen|Schließen|Zurück|Weiter|{text} zur Bestätigung eingeben|Rückgängig|Fertig.|Läuft…|Etwas ist schiefgelaufen.|{count} Element|{count} Elemente|Schließt in {count} s|Technische Details',
  ),
  pt: row(
    'Confirmar|Cancelar|Fechar|Voltar|Avançar|Digite {text} para confirmar|Desfazer|Concluído.|Processando…|Algo deu errado.|{count} item|{count} itens|Fecha em {count} s|Detalhes técnicos',
  ),
  ar: row(
    'تأكيد|إلغاء|إغلاق|رجوع|التالي|اكتب {text} للتأكيد|تراجع|تم.|جارٍ العمل…|حدث خطأ ما.|{count} عنصر|{count} عناصر|يغلق خلال {count} ث|تفاصيل تقنية',
  ),
};

/** Built-in labels for a locale, falling back to English. */
export function warAlertDialogLabels(locale: string): WarAlertDialogLabels {
  return dictionary[locale.toLowerCase().split('-')[0] ?? ''] ?? dictionary.en!;
}

/** Replaces `{count}` with a number formatted for the locale. */
export function warAlertDialogCount(
  locale: string,
  count: number,
  one: string,
  other: string,
): string {
  const tag = locale || 'en';
  const template =
    new Intl.PluralRules(tag).select(count) === 'one' ? one : other;
  return template.replace('{count}', new Intl.NumberFormat(tag).format(count));
}
