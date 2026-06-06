import React, { useState } from 'react';
import PixelBubble from "./PixelBubble";

type NavProps = {
    icons: string[];
}

export function Nav ({icons} : NavProps ){
  // Estado para controlar qual botão está ativo (mostrando o aviso)
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  return (
    <div className="bg-white p-8 border-3 rounded-2xl gap-280 grid grid-cols-2 justify-items-center border-black">
      {icons.map((icon, index) => (
        <div key={index} className="relative inline-block">
          
          {/* 1. BALÃO PIXELADO DE AVISO (Aparece em cima do ícone ativo) */}
          {activeIdx === index && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 mb-4 z-50 pointer-events-none min-w-[240px]">
              <PixelBubble>
                Funcionalidade ainda não disponível
              </PixelBubble>
            </div>
          )}

          {/* 2. IMAGEM ENVOLTA NO BOTÃO CLICÁVEL */}
          <button
            onMouseEnter={() => setActiveIdx(index)}
            onMouseLeave={() => setActiveIdx(null)}
            onClick={() => {
              setActiveIdx(index);
              // Faz o balão sumir em telas de celular após 2 segundos
              setTimeout(() => setActiveIdx(null), 2000);
            }}
            className="focus:outline-none active:scale-95 transition-transform"
          >
            <img 
              src={icon} 
              alt={`icon-${index}`} 
              className="w-16 h-16 object-contain" 
            />
          </button>

        </div>
      ))}
    </div>
  );
}