import React from 'react'

interface PixelBubbleProps {
    children?: React.ReactNode;
}

export default function PixelBubble({ children }: PixelBubbleProps) {
    return (
    <div className="inline-flex flex-col items-center select-none font-mono">
      
      {/* ================================================================= */}
      {/* 1. SETA SUPERIOR (Mapeada exatamente pixel por pixel da imagem) */}
      {/* ================================================================= */}
      <div className="flex flex-col items-center w-full">
        {/* Pixel do topo (1 pixel preto centralizado) */}
        <div className="w-2 h-2 bg-black" />
        
        {/* Linha do meio da seta (preto, branco, preto) */}
        <div className="flex h-2">
          <div className="w-2 h-2 bg-black" />
          <div className="w-2 h-2 bg-white" />
          <div className="w-2 h-2 bg-black" />
        </div>
        
        {/* AJUSTADO: w-10 foi para w-6 para encaixar perfeitamente nas quinas da imagem */}
        
      </div>

      {/* ================================================================= */}
      {/* 2. CORPO DO BALÃO (Com as quinas chanfradas idênticas à imagem)  */}
      {/* ================================================================= */}
      <div className="w-full min-w-[280px]">
        
        {/* Linha Superior Recuada (Cria o topo do chanfro) */}
        <div className="mx-2 h-2 bg-black flex justify-center relative">
          {/* AJUSTADO: w-2 foi para w-4 para abrir o espaço exato para a base da seta subir limpa */}
          <div className="absolute top-0 w-6 h-2 bg-white" />
        </div>

        {/* Corpo Principal Central */}
        <div className="flex">
          {/* Borda Lateral Esquerda Própria (Rígida e sem arredondar) */}
          <div className="w-2 bg-black flex-shrink-0" />
          
          {/* Miolo Branco para Conteúdo */}
          <div className="flex-grow bg-white titulos text-black px-8 py-4 text-center uppercase tracking-wider font-bold text-sm">
            {children || ""}
          </div>
          
          {/* Borda Lateral Direita Própria */}
          <div className="w-2 bg-black flex-shrink-0" />
        </div>

        {/* Linha Inferior Recuada (Cria a base do chanfro) */}
        <div className="mx-2 h-2 bg-black" />
        
      </div>
    </div>
  );
};