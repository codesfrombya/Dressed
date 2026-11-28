import type { ClothingItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { readLayout } from '../utils/canvasLayout';
import GarmentArt from './GarmentArt';
import OutfitPreview from './OutfitPreview';

/** Mostra a composição livre quando o navegador conhece as posições salvas. */
export default function SavedLookPreview({ outfitId, items }: { outfitId: string; items: ClothingItem[] }) {
  const { user } = useAuth();
  const layout = readLayout(user?.id || 'anonymous', outfitId);
  if (!items.some(item => layout[item.id])) return <OutfitPreview items={items}/>;
  return <div className="dressed-saved-preview">
    {items.map((item, idx) => {
      const pos = layout[item.id] || { x: 5 + idx % 3 * 30, y: 9 + Math.floor(idx / 3) * 23, w: 31, z: idx + 1, rotation: 0 };
      return <div className="dressed-saved-piece" key={item.id} style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}%`, zIndex: pos.z, transform: `rotate(${pos.rotation}deg)` }}><GarmentArt item={item} compact/></div>;
    })}
  </div>;
}
