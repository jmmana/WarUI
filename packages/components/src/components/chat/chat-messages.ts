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
}

export const warChatLocales: Record<string, WarChatMessages> = {
  en: {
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
  },
  es: {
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
  },
};

/** Resolves strings for a locale (language subtag fallback), with host overrides on top. */
export function chatMessages(
  locale: string,
  overrides: Partial<WarChatMessages> = {},
): WarChatMessages {
  const base =
    warChatLocales[locale] ??
    warChatLocales[locale.split('-')[0] ?? 'en'] ??
    warChatLocales.en!;
  return { ...base, ...overrides };
}
