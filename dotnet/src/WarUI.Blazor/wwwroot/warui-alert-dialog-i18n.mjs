// packages/components/dist/components/alert-dialog/alert-dialog-i18n.js
var e = (e) => {
	let [t, n, r, i, a, o, s, c, l, u, d, f, p, m] = e.split("|");
	return {
		confirm: t,
		cancel: n,
		close: r,
		back: i,
		next: a,
		type: o,
		undo: s,
		done: c,
		working: l,
		failed: u,
		item: d,
		items: f,
		seconds: p,
		details: m
	};
}, t = {
	en: e("Confirm|Cancel|Close|Back|Next|Type {text} to confirm|Undo|Done.|Working…|Something went wrong.|{count} item|{count} items|Closes in {count} s|Technical details"),
	es: e("Confirmar|Cancelar|Cerrar|Atrás|Siguiente|Escribe {text} para confirmar|Deshacer|Hecho.|Procesando…|Algo salió mal.|{count} elemento|{count} elementos|Se cierra en {count} s|Detalles técnicos"),
	fr: e("Confirmer|Annuler|Fermer|Retour|Suivant|Saisissez {text} pour confirmer|Annuler l’action|Terminé.|En cours…|Une erreur est survenue.|{count} élément|{count} éléments|Fermeture dans {count} s|Détails techniques"),
	de: e("Bestätigen|Abbrechen|Schließen|Zurück|Weiter|{text} zur Bestätigung eingeben|Rückgängig|Fertig.|Läuft…|Etwas ist schiefgelaufen.|{count} Element|{count} Elemente|Schließt in {count} s|Technische Details"),
	pt: e("Confirmar|Cancelar|Fechar|Voltar|Avançar|Digite {text} para confirmar|Desfazer|Concluído.|Processando…|Algo deu errado.|{count} item|{count} itens|Fecha em {count} s|Detalhes técnicos"),
	ar: e("تأكيد|إلغاء|إغلاق|رجوع|التالي|اكتب {text} للتأكيد|تراجع|تم.|جارٍ العمل…|حدث خطأ ما.|{count} عنصر|{count} عناصر|يغلق خلال {count} ث|تفاصيل تقنية")
};
function n(e) {
	return t[e.toLowerCase().split("-")[0] ?? ""] ?? t.en;
}
function r(e, t, n, r) {
	let i = e || "en";
	return (new Intl.PluralRules(i).select(t) === "one" ? n : r).replace("{count}", new Intl.NumberFormat(i).format(t));
}
export { n, r as t };
