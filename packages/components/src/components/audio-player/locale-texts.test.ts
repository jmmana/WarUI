import { describe, expect, it } from 'vitest';
import './full.js';

/** Renders a playlist player with every optional control in one locale. */
async function renderPlayer(locale: string): Promise<ShadowRoot> {
  const player = document.createElement('war-audio-player');
  Object.assign(player, {
    locale,
    playlist: [{ src: 'a.mp3' }, { src: 'b.mp3' }],
    searchablePlaylist: true,
    showTrackFavorites: true,
    showSleepTimer: true,
    showEq: true,
    showOutputDeviceSelector: true,
    showTranscript: true,
    searchableTranscript: true,
    showTranscriptExport: true,
    dismissible: true,
    expanded: true,
  });
  document.body.replaceChildren(player);
  await player.updateComplete;
  return player.shadowRoot!;
}

const labels = (root: ShadowRoot): string[] =>
  [...root.querySelectorAll('[aria-label]')].map((node) =>
    node.getAttribute('aria-label')!,
  );

describe('war-audio-player texts', () => {
  it('follows the Spanish locale', async () => {
    const root = await renderPlayer('es');
    expect(labels(root)).toEqual(
      expect.arrayContaining([
        'Aleatorio',
        'Favorito',
        'Buscar en la cola',
        'Temporizador de apagado',
        'Ecualizador',
        'Dispositivo de salida',
        'Buscar en la transcripción',
        'Cerrar',
      ]),
    );
    expect(root.textContent).toContain('Predeterminado');
    expect(root.textContent).toContain('Realce de voz');
  });

  it('keeps the English texts', async () => {
    const root = await renderPlayer('en');
    expect(labels(root)).toEqual(
      expect.arrayContaining([
        'Shuffle',
        'Favorite',
        'Search queue',
        'Sleep timer',
        'Equalizer',
        'Output device',
        'Search transcript',
        'Close',
      ]),
    );
    expect(root.textContent).toContain('Default');
    expect(root.textContent).toContain('voice-boost');
  });
});
