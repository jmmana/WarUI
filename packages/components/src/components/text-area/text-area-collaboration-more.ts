


export type WarTextAreaPasteImagesMode =
  | boolean
  | 'attachment'
  | 'inline';

export interface WarTextAreaDraftStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

export interface WarTextAreaTransformRequest {
  text: string;
  selectionStart: number;
  selectionEnd: number;
  selectedText: string;
  action?: string;
  targetLanguage?: string;
}

export interface WarTextAreaTransformResult {
  text: string;
  summary?: string;
  language?: string;
}

export type WarTextAreaTransformFn = (
  request: WarTextAreaTransformRequest,
) =>
  | Promise<string | WarTextAreaTransformResult>
  | string
  | WarTextAreaTransformResult;

export interface WarTextAreaTransformAction {
  id: string;
  label: string;
  targetLanguage?: string;
}