import { useState } from 'react';

export default function ImageGallery({ images = [] }) {
  const [active, setActive] = useState(0);
  const img = images[active];

  return (
    <div>
      <div className="aspect-square rounded-2xl overflow-hidden bg-black/5 mb-3">
        {img && <img src={img.url} alt="Product" className="w-full h-full object-cover" />}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
          {images.map((im, idx) => (
            <button
              key={im.publicId || idx}
              onClick={() => setActive(idx)}
              className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition ${
                active === idx ? 'border-[var(--color-primary-500)]' : 'border-transparent'
              }`}
            >
              <img src={im.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
