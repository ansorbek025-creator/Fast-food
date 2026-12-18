import { UtensilsCrossed } from 'lucide-react';

// RestoPOS logotipi: tekis (flat) belgi — lucide "UtensilsCrossed" ikonkasi + so'z belgisi
export default function Logo({ size = 32, light = false, tagline }) {
  return (
    <span className={`logo ${light ? 'logo-light' : ''}`} style={{ '--logo-size': `${size}px` }}>
      <span className="logo-mark" aria-hidden="true">
        <UtensilsCrossed size={Math.round(size * 0.58)} strokeWidth={2.2} />
      </span>
      <span className="logo-words">
        <span className="logo-text">Resto<span>POS</span></span>
        {tagline && <span className="logo-tagline">{tagline}</span>}
      </span>
    </span>
  );
}
