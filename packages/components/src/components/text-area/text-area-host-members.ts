/** Private private and protected methods, accessors and event handlers, as moved code sees them. */
export interface WarTextAreaMemberInternals {
  readonly isEffectivelyDisabled: boolean;
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ) => boolean;
  readonly textareaElement: HTMLTextAreaElement | null;
  readonly backdropElement: HTMLElement | null;
  readonly gutterElement: HTMLElement | null;
  handleHostPointerEnter: () => void;
  handleHostPointerLeave: () => void;
  handleTooltipPointerEnter: () => void;
  handleTooltipPointerLeave: () => void;
  handleGlobalTooltipOpen: (event: Event) => void;
  handleMotionMediaChange: (event: MediaQueryListEvent) => void;
  handleColorSchemeMediaChange: (event: MediaQueryListEvent) => void;
  handleHostKeyDownCapture: () => void;
  handleHostPointerDownCapture: () => void;
  handleExternalFormData: (event: FormDataEvent) => void;
  handleExternalFormReset: () => void;
  handleCompositionStart: () => void;
  handleCompositionEnd: (event: CompositionEvent) => void;
  handleInput: (event: Event) => void;
  handleTextareaScroll: () => void;
  handleTextareaKeyDown: (event: KeyboardEvent) => void;
  handlePaste: (event: ClipboardEvent) => void;
  handleDragEnter: (event: DragEvent) => void;
  handleDragOver: (event: DragEvent) => void;
  handleDragLeave: (event: DragEvent) => void;
  handleDrop: (event: DragEvent) => void;
  handleFileInputChange: (event: Event) => void;
  handleChange: () => void;
  handleFocus: (event?: FocusEvent) => void;
  handleBlur: (event: FocusEvent) => void;
  handleSelectionActivity: () => void;
  handleResizePointerDown: (event: PointerEvent) => void;
  handleResizePointerMove: (event: PointerEvent) => void;
  handleResizePointerUp: (event: PointerEvent) => void;
  handleResizeKeyDown: (event: KeyboardEvent) => void;
  handleFullscreenDialogKeyDown: (event: KeyboardEvent) => void;
  handleChatAttachChange: (event: Event) => void;
  handleToolbarKeyDown: (event: KeyboardEvent) => void;
  feature: <T>(name: string) => T | undefined;
  readonly direction: 'ltr' | 'rtl';
  renderFeature: (name: string, ...args: unknown[]) => unknown;
}
