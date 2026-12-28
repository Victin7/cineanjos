// Pure visual-effect rules (no DOM), so they can be unit tested.
export const MAX_TILT_DEG = 10;

/** Pointer position inside a card → rotation (deg) and glare position (%). */
export function tiltFromPointer(x: number, y: number, width: number, height: number, max = MAX_TILT_DEG) {
  if (width <= 0 || height <= 0) return { rx: 0, ry: 0, gx: 50, gy: 50 };
  const px = Math.min(1, Math.max(0, x / width));
  const py = Math.min(1, Math.max(0, y / height));
  const round = (n: number) => Math.round(n * 100) / 100 || 0;
  return { rx: round((0.5 - py) * 2 * max), ry: round((px - 0.5) * 2 * max), gx: Math.round(px * 100), gy: Math.round(py * 100) };
}

export interface VideoEntry { site?: string; type?: string; key?: string; official?: boolean; iso_639_1?: string }

/** Best YouTube trailer key: official trailer first, then any trailer, then teaser. */
export function pickTrailer(videos: { results?: VideoEntry[] } | undefined | null): string | null {
  const list = (videos?.results || []).filter(v => v.site === 'YouTube' && v.key && /^[\w-]{6,20}$/.test(v.key));
  const rank = (v: VideoEntry) => (v.type === 'Trailer' ? 0 : v.type === 'Teaser' ? 2 : 4) + (v.official ? 0 : 1);
  const best = [...list].filter(v => v.type === 'Trailer' || v.type === 'Teaser').sort((a, b) => rank(a) - rank(b))[0];
  return best?.key || null;
}

export function trailerEmbedUrl(key: string) {
  const p = new URLSearchParams({ autoplay: '1', mute: '1', loop: '1', playlist: key, controls: '0', modestbranding: '1', playsinline: '1', rel: '0', disablekb: '1', iv_load_policy: '3' });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(key)}?${p}`;
}

export interface DeviceInfo { cores?: number; memoryGb?: number; webgl: boolean; reducedMotion: boolean }

/** Whether the animated 3D scenes should run; weak or motion-sensitive devices get the static version. */
export function canRun3D(d: DeviceInfo) {
  if (!d.webgl || d.reducedMotion) return false;
  if (d.cores !== undefined && d.cores < 4) return false;
  if (d.memoryGb !== undefined && d.memoryGb < 4) return false;
  return true;
}
