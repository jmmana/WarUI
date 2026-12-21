/** Built-in strings of `war-result-page`. */
export interface WarResultPageMessages {
  success: string;
  error: string;
  warning: string;
  info: string;
  details: string;
  copy: string;
  copied: string;
  loading: string;
  notFound: string;
  forbidden: string;
  unauthorized: string;
  serverError: string;
  empty: string;
  offline: string;
  maintenance: string;
}

const keys = [
  'success',
  'error',
  'warning',
  'info',
  'details',
  'copy',
  'copied',
  'loading',
  'notFound',
  'forbidden',
  'unauthorized',
  'serverError',
  'empty',
  'offline',
  'maintenance',
] as const satisfies readonly (keyof WarResultPageMessages)[];

/** One `|`-separated row per language, in the order of `keys`. */
const rows: Readonly<Record<string, string>> = {
  en: 'Success|Error|Warning|Information|Technical details|Copy code|Copied|Loading|Page not found|Access denied|Sign in required|Server error|Nothing here yet|You are offline|Down for maintenance',
  es: 'Éxito|Error|Advertencia|Información|Detalles técnicos|Copiar código|Copiado|Cargando|Página no encontrada|Acceso denegado|Inicia sesión|Error del servidor|Aún no hay nada|Sin conexión|En mantenimiento',
  fr: 'Succès|Erreur|Avertissement|Information|Détails techniques|Copier le code|Copié|Chargement|Page introuvable|Accès refusé|Connexion requise|Erreur du serveur|Rien pour le moment|Vous êtes hors ligne|En maintenance',
  de: 'Erfolg|Fehler|Warnung|Information|Technische Details|Code kopieren|Kopiert|Wird geladen|Seite nicht gefunden|Zugriff verweigert|Anmeldung erforderlich|Serverfehler|Noch nichts vorhanden|Sie sind offline|Wartungsarbeiten',
  it: 'Operazione riuscita|Errore|Avviso|Informazione|Dettagli tecnici|Copia codice|Copiato|Caricamento|Pagina non trovata|Accesso negato|Accesso richiesto|Errore del server|Ancora niente qui|Sei offline|In manutenzione',
  pt: 'Sucesso|Erro|Aviso|Informação|Detalhes técnicos|Copiar código|Copiado|Carregando|Página não encontrada|Acesso negado|Faça login|Erro do servidor|Nada aqui ainda|Você está offline|Em manutenção',
  nl: 'Gelukt|Fout|Waarschuwing|Informatie|Technische details|Code kopiëren|Gekopieerd|Laden|Pagina niet gevonden|Toegang geweigerd|Aanmelden vereist|Serverfout|Hier is nog niets|Je bent offline|Onderhoud',
  sv: 'Klart|Fel|Varning|Information|Tekniska detaljer|Kopiera kod|Kopierad|Läser in|Sidan hittades inte|Åtkomst nekad|Inloggning krävs|Serverfel|Inget här ännu|Du är offline|Underhåll pågår',
  da: 'Gennemført|Fejl|Advarsel|Information|Tekniske detaljer|Kopiér kode|Kopieret|Indlæser|Siden blev ikke fundet|Adgang nægtet|Login påkrævet|Serverfejl|Intet her endnu|Du er offline|Vedligeholdelse',
  nb: 'Fullført|Feil|Advarsel|Informasjon|Tekniske detaljer|Kopier kode|Kopiert|Laster|Fant ikke siden|Ingen tilgang|Innlogging kreves|Serverfeil|Ingenting her ennå|Du er frakoblet|Vedlikehold',
  fi: 'Onnistui|Virhe|Varoitus|Tiedoksi|Tekniset tiedot|Kopioi koodi|Kopioitu|Ladataan|Sivua ei löytynyt|Pääsy estetty|Kirjautuminen vaaditaan|Palvelinvirhe|Täällä ei ole vielä mitään|Olet offline-tilassa|Huoltokatko',
  pl: 'Sukces|Błąd|Ostrzeżenie|Informacja|Szczegóły techniczne|Kopiuj kod|Skopiowano|Ładowanie|Nie znaleziono strony|Brak dostępu|Wymagane logowanie|Błąd serwera|Nic tu jeszcze nie ma|Jesteś offline|Przerwa techniczna',
  cs: 'Hotovo|Chyba|Upozornění|Informace|Technické podrobnosti|Kopírovat kód|Zkopírováno|Načítání|Stránka nenalezena|Přístup odepřen|Je nutné přihlášení|Chyba serveru|Zatím tu nic není|Jste offline|Probíhá údržba',
  tr: 'Başarılı|Hata|Uyarı|Bilgi|Teknik ayrıntılar|Kodu kopyala|Kopyalandı|Yükleniyor|Sayfa bulunamadı|Erişim reddedildi|Giriş gerekli|Sunucu hatası|Henüz bir şey yok|Çevrimdışısınız|Bakımdayız',
  ru: 'Успешно|Ошибка|Предупреждение|Информация|Технические сведения|Копировать код|Скопировано|Загрузка|Страница не найдена|Доступ запрещён|Требуется вход|Ошибка сервера|Здесь пока пусто|Нет подключения|Техническое обслуживание',
  uk: 'Успішно|Помилка|Попередження|Інформація|Технічні подробиці|Копіювати код|Скопійовано|Завантаження|Сторінку не знайдено|Доступ заборонено|Потрібен вхід|Помилка сервера|Тут поки порожньо|Немає з’єднання|Технічне обслуговування',
  el: 'Επιτυχία|Σφάλμα|Προειδοποίηση|Πληροφορία|Τεχνικές λεπτομέρειες|Αντιγραφή κωδικού|Αντιγράφηκε|Φόρτωση|Η σελίδα δεν βρέθηκε|Δεν επιτρέπεται η πρόσβαση|Απαιτείται σύνδεση|Σφάλμα διακομιστή|Δεν υπάρχει τίποτα ακόμη|Είστε εκτός σύνδεσης|Συντήρηση',
  ar: 'تم بنجاح|خطأ|تحذير|معلومة|التفاصيل التقنية|نسخ الرمز|تم النسخ|جارٍ التحميل|الصفحة غير موجودة|تم رفض الوصول|يلزم تسجيل الدخول|خطأ في الخادم|لا يوجد شيء بعد|أنت غير متصل|الموقع قيد الصيانة',
  he: 'הצלחה|שגיאה|אזהרה|מידע|פרטים טכניים|העתקת הקוד|הועתק|טוען|הדף לא נמצא|הגישה נדחתה|נדרשת התחברות|שגיאת שרת|אין כאן עדיין כלום|אין חיבור לרשת|בתחזוקה',
  fa: 'موفق|خطا|هشدار|اطلاعات|جزئیات فنی|رونوشت کد|رونوشت شد|در حال بارگیری|صفحه پیدا نشد|دسترسی ممنوع است|ورود لازم است|خطای سرور|هنوز چیزی اینجا نیست|آفلاین هستید|در حال تعمیر',
  hi: 'सफल|त्रुटि|चेतावनी|जानकारी|तकनीकी विवरण|कोड कॉपी करें|कॉपी हो गया|लोड हो रहा है|पेज नहीं मिला|पहुँच अस्वीकृत|साइन इन आवश्यक|सर्वर त्रुटि|अभी यहाँ कुछ नहीं है|आप ऑफ़लाइन हैं|रखरखाव जारी है',
  zh: '成功|错误|警告|提示|技术详情|复制代码|已复制|加载中|页面不存在|无权访问|请先登录|服务器错误|暂无内容|网络已断开|系统维护中',
  ja: '成功|エラー|警告|お知らせ|技術的な詳細|コードをコピー|コピーしました|読み込み中|ページが見つかりません|アクセスできません|ログインが必要です|サーバーエラー|まだ何もありません|オフラインです|メンテナンス中',
  ko: '성공|오류|경고|안내|기술 세부 정보|코드 복사|복사됨|불러오는 중|페이지를 찾을 수 없습니다|접근이 거부되었습니다|로그인이 필요합니다|서버 오류|아직 항목이 없습니다|오프라인 상태입니다|점검 중',
  id: 'Berhasil|Kesalahan|Peringatan|Informasi|Detail teknis|Salin kode|Disalin|Memuat|Halaman tidak ditemukan|Akses ditolak|Perlu masuk|Kesalahan server|Belum ada apa pun|Anda sedang offline|Sedang pemeliharaan',
  vi: 'Thành công|Lỗi|Cảnh báo|Thông tin|Chi tiết kỹ thuật|Sao chép mã|Đã sao chép|Đang tải|Không tìm thấy trang|Truy cập bị từ chối|Cần đăng nhập|Lỗi máy chủ|Chưa có gì ở đây|Bạn đang ngoại tuyến|Đang bảo trì',
};

const registered = new Map<string, Partial<WarResultPageMessages>>();

/**
 * Adds or overrides the strings of one language, for every instance created or re-rendered later.
 * @exception sync-public-contract: callers register before the page renders, so it cannot wait for a lazy module.
 */
export function registerResultPageLocale(
  tag: string,
  messages: Partial<WarResultPageMessages>,
): void {
  const key = tag.toLowerCase();
  registered.set(key, { ...registered.get(key), ...messages });
}

/** Languages that ship with the component. */
export const warResultPageLocales: readonly string[] = Object.keys(rows);

/** Builds the strings for a language from the packed table, or an empty object. @exception default-path */
function builtIn(language: string): Partial<WarResultPageMessages> {
  const row = rows[language]?.split('|');
  if (!row) return {};
  return Object.fromEntries(keys.map((key, index) => [key, row[index]!]));
}

/** Strings for a BCP 47 tag: English, then the language, then registrations. @exception default-path */
export function resultPageMessages(tag: string): WarResultPageMessages {
  const full = tag.toLowerCase();
  const language = full.split('-')[0]!;
  return {
    ...(builtIn('en') as WarResultPageMessages),
    ...builtIn(language),
    ...registered.get(language),
    ...registered.get(full),
  };
}
