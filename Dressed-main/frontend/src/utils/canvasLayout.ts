/** Layouts do editor são preferências visuais locais. A API atual salva os itens do look,
 * mas ainda não oferece campos para coordenadas; por isso os recortes do canvas ficam
 * salvos por conta/navegador, sem alterar o backend ou o conteúdo das observações. */
export type CanvasPiece = { x: number; y: number; w: number; z: number; rotation: number };
export type CanvasLayout = Record<string, CanvasPiece>;

export function initialPosition(index: number): CanvasPiece {
  return {
    x: 5 + (index % 3) * 30,
    y: 9 + (Math.floor(index / 3) % 4) * 23,
    w: 31,
    z: index + 1,
    rotation: 0,
  };
}

export const layoutKey = (userId: string, outfitId: string) => `dressed:canvas:v1:${userId}:${outfitId}`;
export const draftKey = (userId: string) => `dressed:builder:draft:${userId}`;

function validPosition(pos: unknown): pos is CanvasPiece {
  if (!pos || typeof pos !== 'object') return false;
  const p = pos as Record<string, unknown>;
  return ['x', 'y', 'w', 'z', 'rotation'].every(key => typeof p[key] === 'number' && Number.isFinite(p[key]));
}

export function readLayout(userId: string, outfitId: string): CanvasLayout {
  try {
    const raw = localStorage.getItem(layoutKey(userId, outfitId));
    if (!raw) return {};
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter((entry): entry is [string, CanvasPiece] => validPosition(entry[1])));
  } catch { return {}; }
}

export function writeLayout(userId: string, outfitId: string, layout: CanvasLayout) {
  try { localStorage.setItem(layoutKey(userId, outfitId), JSON.stringify(layout)); }
  catch { /* O look continua salvo no PostgreSQL mesmo sem a posição local. */ }
}
