import { Buttons } from "../components/Buttons";
import { Cards } from "../components/Cards";
import { Cards1 } from "../components/Cards1";
import { CardsWithButton } from "../components/CardsWithButton";
import { Nav } from "../components/Nav";
import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import { NavMenu } from "../components/NavMenu";

export default function Home() {

  const [mostrarAviso, setMostrarAviso] = useState(false);

  const navigate = useNavigate();
  return (
    <main className="bg-[#FFB5C6] min-h-screen">
      <div className="container mx-auto p-8 grid grid-cols-1 gap-8 justify-center items-center">
        <Nav icons={[
          'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/configuracoes.svg',
          'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/notificacoes.svg',
        ]} />
        <div className="grid grid-cols-1 gap-2 text-center max-w-lg">
          <h2 className="titulos text-3xl">MENSTRUACAO</h2>
          <p className="text-lg">XX DIAS EM ATRASO</p>
          <p className="text-lg">X DE DEZEMBRO - PROX MENSTRUACAO</p>
          <Buttons
            text="adicionar inicio da menstruacao"
            onClick={() => navigate('/calendar?mode=register')}
          />
        </div>
        <div className="grid grid-cols-4 gap-6">
          <Cards title="DIA DO CICLO" number={28} icons={[
            "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/ciclo.svg"
          ]} />
          <Cards title="PERIODO FERTIL" number={28} icons={[
            "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/fertil.svg"
          ]} />
          <Cards title="OVULACAO" number={28} icons={[
            "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/ovulacao.svg"
          ]} />
          <Cards title="PROX MENSTRUACAO" number={28} icons={[
            "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/menstruacao.svg"
          ]} />
        </div>
        <div className="grid grid-cols-1 gap-8">
          <Cards1 title="MODO PARCEIRO" text="Sincronize seu ritmo e seus momentos com seu parceiro." icons={[
            "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/seta-direita.svg"
          ]} />

          <CardsWithButton title="COMO VOCE ESTA SE SENTINDO HOJE??" text="Me conta mais sobre o seu corpo para obtermos uma analise" icons={[
            "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/star-happy.svg"
          ]} />
        </div>

        <CardsWithButton title="MEUS CICLOS" text="21 ciclos registrados" icons={[
          "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/star-happy.svg"
        ]} />

        <NavMenu
          icons={[
            { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/flor.svg', path: '/' },
            { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/calendario.svg', path: '/calendar' },
            { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/adicionar.svg', path: '/novo' },
            { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/coracao.svg', path: '/saude' },
            { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/grafico.svg', path: '/graficos' },
          ]}
        />
      </div>
    </main>
  );
}