import { describe, it, expect } from 'vitest';
import { tiltFromPointer, pickTrailer, canRun3D, trailerEmbedUrl } from '@/lib/cine/motion';

describe('poster tilt', () => {
  it('never exceeds 10 degrees, even outside the card', () => {
    const r = tiltFromPointer(-50, 999, 200, 300);
    expect(r.rx).toBe(-10);
    expect(r.ry).toBe(-10);
  });
  it('is flat in the center', () => {
    expect(tiltFromPointer(100, 150, 200, 300)).toEqual({ rx: 0, ry: 0, gx: 50, gy: 50 });
  });
});

describe('trailer', () => {
  it('prefers official YouTube trailer', () => {
    expect(pickTrailer({ results: [
      { site: 'YouTube', type: 'Teaser', key: 'teaser12345', official: true },
      { site: 'Vimeo', type: 'Trailer', key: 'vimeo123456', official: true },
      { site: 'YouTube', type: 'Trailer', key: 'unofficial1', official: false },
      { site: 'YouTube', type: 'Trailer', key: 'official123', official: true },
    ] })).toBe('official123');
  });
  it('returns null without videos', () => {
    expect(pickTrailer(undefined)).toBeNull();
    expect(pickTrailer({ results: [{ site: 'YouTube', type: 'Clip', key: 'clip1234567' }] })).toBeNull();
  });
  it('embeds muted and looped', () => {
    const url = trailerEmbedUrl('abc123def');
    expect(url).toContain('mute=1');
    expect(url).toContain('loop=1');
    expect(url).toContain('playlist=abc123def');
  });
});

describe('3D gate', () => {
  it('uses static logo for weak devices, no WebGL or reduced motion', () => {
    expect(canRun3D({ cores: 2, memoryGb: 8, webgl: true, reducedMotion: false })).toBe(false);
    expect(canRun3D({ cores: 8, memoryGb: 2, webgl: true, reducedMotion: false })).toBe(false);
    expect(canRun3D({ cores: 8, memoryGb: 8, webgl: false, reducedMotion: false })).toBe(false);
    expect(canRun3D({ cores: 8, memoryGb: 8, webgl: true, reducedMotion: true })).toBe(false);
    expect(canRun3D({ cores: 8, webgl: true, reducedMotion: false })).toBe(true);
  });
});
