import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { foodImages } from '../foodImages';

// Taom rasmi bo'lsa — rasm, bo'lmasa — ikonka (emoji ishlatilmaydi)
export default function FoodImg({ name, className = '' }) {
  const [failed, setFailed] = useState(false);
  const src = foodImages[name];
  if (!src || failed) {
    return (
      <span className={`food-fallback ${className}`} title={name}>
        <UtensilsCrossed strokeWidth={1.6} />
      </span>
    );
  }
  return <img className={`food-photo ${className}`} src={src} alt={name} loading="lazy" onError={() => setFailed(true)} />;
}
