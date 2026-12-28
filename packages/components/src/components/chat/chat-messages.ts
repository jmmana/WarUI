/** Every user-visible string of WarChat. The table is typed: a missing key fails type-checking. */
export interface WarChatMessages {
  log: string;
  typing: string;
  thinking: string;
  seconds: string;
  retry: string;
  errorFallback: string;
  stopped: string;
  you: string;
  assistant: string;
  system: string;
  empty: string;
  welcomeTitle: string;
  welcomeDescription: string;
  loading: string;
  messageLabel: string;
  copy: string;
  copied: string;
  regenerate: string;
  actions: string;
  reasoning: string;
  reasoningThought: string;
  toolPending: string;
  toolRunning: string;
  toolDone: string;
  toolError: string;
  toolInput: string;
  toolOutput: string;
  showAll: string;
  sources: string;
  sourcesCount: string;
  sourceN: string;
  citationMore: string;
  scrollToBottom: string;
  newMessages: string;
  newContent: string;
  composerLabel: string;
  composerResize: string;
  send: string;
  stop: string;
  loadImage: string;
  image: string;
  codeLabel: string;
  taskDone: string;
  taskOpen: string;
  announceContinues: string;
  announceThinking: string;
  announceToolStart: string;
  announceToolEnd: string;
  announceSent: string;
  announceStopped: string;
  announceError: string;
  announceStillWorking: string;
  announceComplete: string;
  continue: string;
  cutOff: string;
  approve: string;
  deny: string;
  remember: string;
  approvalNeeded: string;
  approved: string;
  denied: string;
  copyCsv: string;
  copyTsv: string;
  copyMarkdown: string;
  moreActions: string;
  followUps: string;
  suggestions: string;
  today: string;
  stepsLabel: string;
  stepsCount: string;
  stepsWarnings: string;
  stepsErrors: string;
  stepRunning: string;
  stepDone: string;
  stepWarning: string;
  stepError: string;
  codeShow: string;
  codeHide: string;
}

const en: WarChatMessages = {
  log: 'Conversation',
  typing: 'Assistant is typing',
  thinking: 'Thinking',
  seconds: '{n} s',
  retry: 'Retry',
  errorFallback: 'The response failed.',
  stopped: 'Generation stopped',
  you: 'You',
  assistant: 'Assistant',
  system: 'System',
  empty: 'No messages yet',
  welcomeTitle: 'How can I help?',
  welcomeDescription: 'Ask a question or pick a suggestion to start.',
  loading: 'Loading conversation',
  messageLabel: '{author}, {time}',
  copy: 'Copy',
  copied: 'Copied',
  regenerate: 'Regenerate',
  actions: 'Message actions',
  reasoning: 'Reasoning',
  reasoningThought: 'Thought for {n} s',
  toolPending: 'Waiting',
  toolRunning: 'Running',
  toolDone: 'Done',
  toolError: 'Failed',
  toolInput: 'Input',
  toolOutput: 'Output',
  showAll: 'Show all',
  sources: 'Sources',
  sourcesCount: '{count, plural, one {# source} other {# sources}}',
  sourceN: 'Source {n}',
  citationMore: '+{n}',
  scrollToBottom: 'Scroll to latest message',
  newMessages: '{count, plural, one {# new message} other {# new messages}}',
  newContent: 'New content',
  composerLabel: 'Message',
  composerResize:
    'Resize text area. Use arrow keys to resize, Home to reset',
  send: 'Send',
  stop: 'Stop',
  loadImage: 'Load image',
  image: 'Image',
  codeLabel: 'code',
  taskDone: 'Done',
  taskOpen: 'Not done',
  announceContinues: 'Response continues',
  announceThinking: 'Assistant is thinking',
  announceToolStart: 'Running {tool}',
  announceToolEnd: 'Finished {tool}',
  announceSent: 'Message sent',
  announceStopped: 'Generation stopped',
  announceError: 'Error: {error}',
  announceStillWorking: 'Still working',
  announceComplete: 'Response complete',
  continue: 'Continue',
  cutOff: 'The answer was cut off.',
  approve: 'Approve',
  deny: 'Deny',
  remember: 'Remember my choice',
  approvalNeeded: 'Approval needed to run {tool}',
  approved: 'Approved',
  denied: 'Denied',
  copyCsv: 'Copy CSV',
  copyTsv: 'Copy TSV',
  copyMarkdown: 'Copy Markdown',
  moreActions: 'More actions',
  followUps: 'Follow-up questions',
  suggestions: 'Suggestions',
  today: 'Today',
  stepsLabel: 'Steps',
  stepsCount: '{count, plural, one {# step} other {# steps}}',
  stepsWarnings: '{count, plural, one {# warning} other {# warnings}}',
  stepsErrors: '{count, plural, one {# error} other {# errors}}',
  stepRunning: 'Running',
  stepDone: 'Done',
  stepWarning: 'Warning',
  stepError: 'Error',
  codeShow: 'Show code',
  codeHide: 'Hide code',
};

const es: WarChatMessages = {
  log: 'Conversación',
  typing: 'El asistente está escribiendo',
  thinking: 'Pensando',
  seconds: '{n} s',
  retry: 'Reintentar',
  errorFallback: 'La respuesta falló.',
  stopped: 'Generación detenida',
  you: 'Tú',
  assistant: 'Asistente',
  system: 'Sistema',
  empty: 'Aún no hay mensajes',
  welcomeTitle: '¿En qué puedo ayudarte?',
  welcomeDescription: 'Haz una pregunta o elige una sugerencia para empezar.',
  loading: 'Cargando la conversación',
  messageLabel: '{author}, {time}',
  copy: 'Copiar',
  copied: 'Copiado',
  regenerate: 'Regenerar',
  actions: 'Acciones del mensaje',
  reasoning: 'Razonamiento',
  reasoningThought: 'Pensó durante {n} s',
  toolPending: 'En espera',
  toolRunning: 'En curso',
  toolDone: 'Listo',
  toolError: 'Falló',
  toolInput: 'Entrada',
  toolOutput: 'Salida',
  showAll: 'Mostrar todo',
  sources: 'Fuentes',
  sourcesCount: '{count, plural, one {# fuente} other {# fuentes}}',
  sourceN: 'Fuente {n}',
  citationMore: '+{n}',
  scrollToBottom: 'Ir al último mensaje',
  newMessages:
    '{count, plural, one {# mensaje nuevo} other {# mensajes nuevos}}',
  newContent: 'Contenido nuevo',
  composerLabel: 'Mensaje',
  composerResize:
    'Cambiar el tamaño del cuadro de texto. Usa las flechas; Inicio lo restablece',
  send: 'Enviar',
  stop: 'Detener',
  loadImage: 'Cargar imagen',
  image: 'Imagen',
  codeLabel: 'código',
  taskDone: 'Hecho',
  taskOpen: 'Pendiente',
  announceContinues: 'La respuesta continúa',
  announceThinking: 'El asistente está pensando',
  announceToolStart: 'Ejecutando {tool}',
  announceToolEnd: '{tool} terminó',
  announceSent: 'Mensaje enviado',
  announceStopped: 'Generación detenida',
  announceError: 'Error: {error}',
  announceStillWorking: 'Sigue trabajando',
  announceComplete: 'Respuesta completa',
  continue: 'Continuar',
  cutOff: 'La respuesta se cortó.',
  approve: 'Aprobar',
  deny: 'Denegar',
  remember: 'Recordar mi elección',
  approvalNeeded: 'Se necesita aprobación para ejecutar {tool}',
  approved: 'Aprobado',
  denied: 'Denegado',
  copyCsv: 'Copiar CSV',
  copyTsv: 'Copiar TSV',
  copyMarkdown: 'Copiar Markdown',
  moreActions: 'Más acciones',
  followUps: 'Preguntas de seguimiento',
  suggestions: 'Sugerencias',
  today: 'Hoy',
  stepsLabel: 'Pasos',
  stepsCount: '{count, plural, one {# paso} other {# pasos}}',
  stepsWarnings: '{count, plural, one {# advertencia} other {# advertencias}}',
  stepsErrors: '{count, plural, one {# error} other {# errores}}',
  stepRunning: 'En curso',
  stepDone: 'Listo',
  stepWarning: 'Advertencia',
  stepError: 'Error',
  codeShow: 'Mostrar código',
  codeHide: 'Ocultar código',
};

export const warChatLocales: Record<string, WarChatMessages> = { en, es };

/** Adds or replaces a whole translation, for example `registerChatTranslation('fr', table)`. */
export function registerChatTranslation(
  locale: string,
  table: WarChatMessages,
): void {
  warChatLocales[locale] = table;
}

/** Resolves strings for a locale (language subtag fallback), with per-instance overrides on top. */
export function chatMessages(
  locale: string,
  overrides: Partial<WarChatMessages> = {},
): WarChatMessages {
  const base =
    warChatLocales[locale] ??
    warChatLocales[locale.split('-')[0] ?? 'en'] ??
    en;
  return { ...base, ...overrides };
}

/** Fills `{name}` placeholders and ICU-style `{count, plural, one {...} other {...}}` through Intl. */
export function formatChat(
  template: string,
  values: Record<string, string | number>,
  locale = 'en',
): string {
  const plural = /\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/;
  let out = template;
  const m = plural.exec(out);
  if (m) {
    const n = Number(values[m[1]!]);
    let rule = 'other';
    try {
      rule = new Intl.PluralRules(locale).select(n);
    } catch {
      rule = n === 1 ? 'one' : 'other';
    }
    const body = (rule === 'one' ? m[2]! : m[3]!).replace(
      /#/g,
      new Intl.NumberFormat(locale).format(n),
    );
    out = out.replace(plural, body);
  }
  return out.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''));
}
