import React, { useState } from 'react';
import PixelBubble from "./PixelBubble";

type NavIcon = {
  url: string;
  onClick?: () => void;
};

type NavProps = {
  icons: (string | NavIcon)[];
};

export function Nav({ icons }: NavProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <div className='w-full'>
      <div className="bg-white rounded-3xl shadow-xl p-4 md:p-6 flex flex-wrap items-center justify-center gap-70 lg:gap-370 mx-auto">
        {icons.map((item, index) => {
          const url     = typeof item === 'string' ? item : item.url;
          const onClick = typeof item === 'string' ? undefined : item.onClick;
          const hasAction = Boolean(onClick);

          return (
            <div key={index} className="relative inline-block">

              {/* Balão só aparece quando NÃO há ação definida */}
              {!hasAction && activeIdx === index && (
                <div className="absolute top-18 left-1/2 -translate-x-1/2 mb-3 z-50 pointer-events-none min-w-50 md:min-w-60">
                  <PixelBubble>
                    Funcionalidade ainda não disponível
                  </PixelBubble>
                </div>
              )}

              <button
                onMouseEnter={() => { if (!hasAction) setActiveIdx(index); }}
                onMouseLeave={() => setActiveIdx(null)}
                onClick={() => {
                  if (onClick) {
                    onClick();
                  } else {
                    setActiveIdx(index);
                    setTimeout(() => setActiveIdx(null), 2000);
                  }
                }}
                className="focus:outline-none active:scale-95 transition-transform cursor-pointer"
              >
                <img
                  src={url}
                  alt={`icon-${index}`}
                  className="w-8 h-8 md:w-16 md:h-16 object-contain"
                />
              </button>

            </div>
          );
        })}
      </div>
    </div>
  );
}