/**
 * Streaming-tolerant markdown parser and URL policy for WarChat (CHAT-A04-F01, F02, F09, F10).
 * Pure functions, no DOM. Raw HTML is never interpreted: it stays text.
 */

export type Inline =
  | { t: 'text'; text: string }
  | { t: 'strong' | 'em' | 'del'; children: Inline[] }
  | { t: 'code'; text: string }
  | { t: 'link'; href: string; children: Inline[]; disabled?: boolean }
  | { t: 'image'; src: string; alt: string };


export type Block =
  | { t: 'heading'; level: number; children: Inline[] }
  | { t: 'paragraph'; children: Inline[] }
  | { t: 'code'; lang: string; text: string; closed: boolean }
  | { t: 'quote'; children: Block[] }
  | {
      t: 'list';
      ordered: boolean;
      start: number;
      items: { task: boolean | null; children: Block[] }[];
    }
  | {
      t: 'table';
      align: ('left' | 'right' | 'center' | null)[];
      head: Inline[][];
      rows: Inline[][][];
    }
  | { t: 'hr' };


export interface MarkdownParseOptions {
  /** Close unfinished constructs while text is still arriving. */
  streaming?: boolean;
  /** What an unfinished `[text](url` shows: its text only, or a link without target. */
  incompleteLinkMode?: 'text' | 'disabled-link';
}


export interface LinkRead {
  label: string;
  href: string;
  end: number;
  open: boolean;
}


export type ImageVerdict =
  | { ok: true; src: string }
  | { ok: false; reason: 'origin' | 'protocol' | 'data' | 'invalid' };
