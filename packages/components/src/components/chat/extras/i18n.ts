/** Strings of the WarChat extras (actions, attachments, media, history). Typed: a missing key fails type-checking. */
export interface WarChatExtraMessages {
  edit: string;
  save: string;
  cancel: string;
  editLabel: string;
  goodResponse: string;
  badResponse: string;
  feedbackReason: string;
  feedbackSend: string;
  feedbackThanks: string;
  previousVersion: string;
  nextVersion: string;
  versionOf: string;
  readAloud: string;
  stopReading: string;
  quote: string;
  exportChat: string;
  attach: string;
  removeFile: string;
  uploading: string;
  uploadFailed: string;
  tooLarge: string;
  wrongType: string;
  tooMany: string;
  dropHere: string;
  charsLeft: string;
  overLimit: string;
  dictate: string;
  stopDictation: string;
  voiceUnsupported: string;
  noMatches: string;
  openImage: string;
  closeImage: string;
  imageGenerating: string;
  playAudio: string;
  pauseAudio: string;
  download: string;
  loadOlder: string;
  loadingOlder: string;
  unread: string;
  searchPlaceholder: string;
  searchResults: string;
  nextResult: string;
  previousResult: string;
  planLabel: string;
  planProgress: string;
  progressLabel: string;
  shortcuts: string;
  shortcutsHelp: string;
  closeHelp: string;
  today: string;
  yesterday: string;
  systemNotice: string;
  queued: string;
  metricsTokens: string;
  newChat: string;
  loadingConversations: string;
  noConversations: string;
  unreadCount: string;
  collapseStep: string;
  expandStep: string;
  stepCount: string;
  stepsFailed: string;
  reasoning: string;
  you: string;
  assistant: string;
  system: string;
  transcript: string;
  stopped: string;
  messagesLabel: string;
  commands: string;
  mentions: string;
  showShortcuts: string;
  stopGenerating: string;
  focusComposer: string;
  previousMessage: string;
  nextMessage: string;
}

export const en: WarChatExtraMessages = {
  edit: 'Edit',
  save: 'Save and resend',
  cancel: 'Cancel',
  editLabel: 'Edit your message',
  goodResponse: 'Good response',
  badResponse: 'Bad response',
  feedbackReason: 'What went wrong?',
  feedbackSend: 'Send feedback',
  feedbackThanks: 'Thanks for your feedback',
  previousVersion: 'Previous version',
  nextVersion: 'Next version',
  versionOf: 'Version {index} of {count}',
  readAloud: 'Read aloud',
  stopReading: 'Stop reading',
  quote: 'Quote',
  exportChat: 'Export conversation',
  attach: 'Attach files',
  removeFile: 'Remove {name}',
  uploading: 'Uploading {name}, {percent}%',
  uploadFailed: '{name} could not be uploaded',
  tooLarge: '{name} is larger than {max}',
  wrongType: '{name} is not an accepted file type',
  tooMany: 'At most {max} files can be attached',
  dropHere: 'Drop files to attach them',
  charsLeft: '{count} characters left',
  overLimit: '{count} characters over the limit',
  dictate: 'Dictate',
  stopDictation: 'Stop dictation',
  voiceUnsupported: 'Voice input is not available in this browser',
  noMatches: 'No matches',
  openImage: 'Open image',
  closeImage: 'Close image',
  imageGenerating: 'Generating image',
  playAudio: 'Play audio',
  pauseAudio: 'Pause audio',
  download: 'Download',
  loadOlder: 'Load older messages',
  loadingOlder: 'Loading older messages',
  unread: 'New messages',
  searchPlaceholder: 'Search the conversation',
  searchResults: '{count, plural, one {# result} other {# results}}',
  nextResult: 'Next result',
  previousResult: 'Previous result',
  planLabel: 'Plan',
  planProgress: '{done} of {total} done',
  progressLabel: 'Progress',
  shortcuts: 'Keyboard shortcuts',
  shortcutsHelp: 'Press ? for keyboard shortcuts',
  closeHelp: 'Close',
  today: 'Today',
  yesterday: 'Yesterday',
  systemNotice: 'Notice',
  queued: 'Queued',
  metricsTokens: '{count} tokens',
  newChat: 'New chat',
  loadingConversations: 'Loading conversations',
  noConversations: 'No conversations yet',
  unreadCount: '{count} unread',
  collapseStep: 'Collapse {label}',
  expandStep: 'Expand {label}',
  stepCount: '{count, plural, one {# step} other {# steps}}',
  stepsFailed: '{count} failed',
  reasoning: 'Reasoning',
  you: 'You',
  assistant: 'Assistant',
  system: 'System',
  transcript: 'Transcript',
  stopped: 'Stopped',
  messagesLabel: 'Messages',
  commands: 'Commands',
  mentions: 'Mentions',
  showShortcuts: 'Show shortcuts',
  stopGenerating: 'Stop generating',
  focusComposer: 'Focus the composer',
  previousMessage: 'Previous message',
  nextMessage: 'Next message',
};

export const es: WarChatExtraMessages = {
  edit: 'Editar',
  save: 'Guardar y reenviar',
  cancel: 'Cancelar',
  editLabel: 'Editar tu mensaje',
  goodResponse: 'Buena respuesta',
  badResponse: 'Mala respuesta',
  feedbackReason: '¿Qué salió mal?',
  feedbackSend: 'Enviar comentario',
  feedbackThanks: 'Gracias por tu comentario',
  previousVersion: 'Versión anterior',
  nextVersion: 'Versión siguiente',
  versionOf: 'Versión {index} de {count}',
  readAloud: 'Leer en voz alta',
  stopReading: 'Detener lectura',
  quote: 'Citar',
  exportChat: 'Exportar conversación',
  attach: 'Adjuntar archivos',
  removeFile: 'Quitar {name}',
  uploading: 'Subiendo {name}, {percent}%',
  uploadFailed: 'No se pudo subir {name}',
  tooLarge: '{name} supera {max}',
  wrongType: '{name} no es un tipo de archivo aceptado',
  tooMany: 'Se pueden adjuntar como máximo {max} archivos',
  dropHere: 'Suelta los archivos para adjuntarlos',
  charsLeft: 'Quedan {count} caracteres',
  overLimit: '{count} caracteres sobre el límite',
  dictate: 'Dictar',
  stopDictation: 'Detener dictado',
  voiceUnsupported: 'La entrada de voz no está disponible en este navegador',
  noMatches: 'Sin coincidencias',
  openImage: 'Abrir imagen',
  closeImage: 'Cerrar imagen',
  imageGenerating: 'Generando imagen',
  playAudio: 'Reproducir audio',
  pauseAudio: 'Pausar audio',
  download: 'Descargar',
  loadOlder: 'Cargar mensajes anteriores',
  loadingOlder: 'Cargando mensajes anteriores',
  unread: 'Mensajes nuevos',
  searchPlaceholder: 'Buscar en la conversación',
  searchResults: '{count, plural, one {# resultado} other {# resultados}}',
  nextResult: 'Resultado siguiente',
  previousResult: 'Resultado anterior',
  planLabel: 'Plan',
  planProgress: '{done} de {total} completadas',
  progressLabel: 'Progreso',
  shortcuts: 'Atajos de teclado',
  shortcutsHelp: 'Pulsa ? para ver los atajos de teclado',
  closeHelp: 'Cerrar',
  today: 'Hoy',
  yesterday: 'Ayer',
  systemNotice: 'Aviso',
  queued: 'En cola',
  metricsTokens: '{count} tokens',
  newChat: 'Chat nuevo',
  loadingConversations: 'Cargando conversaciones',
  noConversations: 'Aún no hay conversaciones',
  unreadCount: '{count} sin leer',
  collapseStep: 'Contraer {label}',
  expandStep: 'Expandir {label}',
  stepCount: '{count, plural, one {# paso} other {# pasos}}',
  stepsFailed: '{count} con error',
  reasoning: 'Razonamiento',
  you: 'Tú',
  assistant: 'Asistente',
  system: 'Sistema',
  transcript: 'Transcripción',
  stopped: 'Detenido',
  messagesLabel: 'Mensajes',
  commands: 'Comandos',
  mentions: 'Menciones',
  showShortcuts: 'Mostrar atajos',
  stopGenerating: 'Detener la generación',
  focusComposer: 'Ir al cuadro de mensaje',
  previousMessage: 'Mensaje anterior',
  nextMessage: 'Mensaje siguiente',
};

export const warChatExtraLocales: Record<string, WarChatExtraMessages> = {
  en,
  es,
};

/** Resolves the extras strings for a locale (language subtag fallback) with overrides on top. */
export function extraMessages(
  locale: string,
  overrides: Partial<WarChatExtraMessages> = {},
): WarChatExtraMessages {
  const base =
    warChatExtraLocales[locale] ??
    warChatExtraLocales[locale.split('-')[0] ?? 'en'] ??
    en;
  return { ...base, ...overrides };
}

/** Fills `{name}` placeholders and `{count, plural, one {#...} other {#...}}` through Intl. */
export function fill(
  template: string,
  values: Record<string, string | number> = {},
  locale = 'en',
): string {
  let out = template.replace(
    /\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/g,
    (_, key: string, one: string, other: string) => {
      const n = Number(values[key]);
      let rule = 'other';
      try {
        rule = new Intl.PluralRules(locale).select(n);
      } catch {
        rule = n === 1 ? 'one' : 'other';
      }
      return (rule === 'one' ? one : other).replace(/#/g, String(n));
    },
  );
  out = out.replace(/\{(\w+)\}/g, (m, key: string) =>
    key in values ? String(values[key]) : m,
  );
  return out;
}
