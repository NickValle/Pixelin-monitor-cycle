import { Buttons } from "../components/Buttons";
import { Cards } from "../components/Cards";
import { Cards1 } from "../components/Cards1";
import { CardsWithButton } from "../components/CardsWithButton";
import { Nav } from "../components/Nav";
import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { NavMenu } from "../components/NavMenu";
import { supabase } from '../supabase/supabase';
import { differenceInCalendarDays, addDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface PerfilCiclo {
  data_ultima_menstruacao: string;
  duracao_ciclo: number;
  duracao_fluxo: number;
}

function calcularDados(perfil: PerfilCiclo) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [ano, mes, dia] = perfil.data_ultima_menstruacao.split('-').map(Number);
  const lastPeriod = new Date(ano, mes - 1, dia);

  const ciclo = perfil.duracao_ciclo ?? 28;
  const fluxo = perfil.duracao_fluxo ?? 5;

  const diasDesdeUltima = differenceInCalendarDays(today, lastPeriod);
  const ciclosCompletos = Math.floor(diasDesdeUltima / ciclo);
  const diaCicloAtual = (diasDesdeUltima % ciclo) + 1;

  // Próxima menstruação
  const proximaMenstruacaoData = addDays(lastPeriod, (ciclosCompletos + 1) * ciclo);
  const diasParaProxima = differenceInCalendarDays(proximaMenstruacaoData, today);

  // Menstruando agora
  const menstruandoAgora = diaCicloAtual <= fluxo;

  // Atraso: passou pelo menos 1 ciclo completo e não está menstruando
  const emAtraso = ciclosCompletos > 0 && !menstruandoAgora;
  const diasEmAtraso = emAtraso ? diaCicloAtual - 1 : 0;

  // Ovulação: dia (ciclo - 14) do ciclo
  const diaOvulacao = ciclo - 14;
  const diasAteOvulacao =
    diaCicloAtual <= diaOvulacao
      ? diaOvulacao - diaCicloAtual
      : (ciclo - diaCicloAtual) + diaOvulacao;
  const dataOvulacao = addDays(today, diasAteOvulacao);

  // Período fértil: ovulacao - 5 até ovulacao + 1
  const inicioPeriodoFertil = diaOvulacao - 5;
  const fimPeriodoFertil = diaOvulacao + 1;
  let diasAteFertil: number;
  let emPeriodoFertil = false;
  if (diaCicloAtual >= inicioPeriodoFertil && diaCicloAtual <= fimPeriodoFertil) {
    emPeriodoFertil = true;
    diasAteFertil = 0;
  } else if (diaCicloAtual < inicioPeriodoFertil) {
    diasAteFertil = inicioPeriodoFertil - diaCicloAtual;
  } else {
    diasAteFertil = (ciclo - diaCicloAtual) + inicioPeriodoFertil;
  }

  const proximaFormatada = format(proximaMenstruacaoData, "d 'DE' MMMM", { locale: ptBR }).toUpperCase();

  return {
    diaCicloAtual,
    diasParaProxima,
    emAtraso,
    diasEmAtraso,
    menstruandoAgora,
    diasAteOvulacao,
    dataOvulacao,
    emPeriodoFertil,
    diasAteFertil,
    proximaMenstruacaoData,
    proximaFormatada,
  };
}

export default function Home() {
  const navigate = useNavigate();
  const [perfil, setPerfil] = useState<PerfilCiclo | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function fetchPerfil() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setCarregando(false); return; }

      const { data } = await supabase
        .from('perfis_ciclo')
        .select('data_ultima_menstruacao, duracao_ciclo, duracao_fluxo')
        .eq('id', user.id)
        .single();

      if (data) setPerfil(data);
      setCarregando(false);
    }
    fetchPerfil();
  }, []);

  const dados = perfil ? calcularDados(perfil) : null;

  // Texto principal: atraso, menstruando ou contagem
  const textoStatus = carregando
    ? '...'
    : !dados
    ? 'SEM DADOS'
    : dados.emAtraso
    ? `${dados.diasEmAtraso} DIAS EM ATRASO`
    : dados.menstruandoAgora
    ? 'MENSTRUANDO AGORA'
    : `EM ${dados.diasParaProxima} DIAS`;

  const textoProxima = carregando
    ? '...'
    : dados
    ? `PROX MENSTRUACAO - ${dados.proximaFormatada}`
    : '--';

  // Valores dos cards
  const diaCicloStr  = dados ? `${dados.diaCicloAtual}` : '--';
  const fertil       = dados ? (dados.emPeriodoFertil ? 'AGORA' : `${dados.diasAteFertil}D`) : '--';
  const ovulacao     = dados ? (dados.diasAteOvulacao === 0 ? 'HOJE' : `${dados.diasAteOvulacao}D`) : '--';
  const proxMenstr   = dados ? `${dados.diasParaProxima}D` : '--';

  return (
    <main className="bg-[#FFB5C6] min-h-screen w-full overflow-x-hidden">
      <div className="w-full max-w-md lg:max-w-full mx-auto px-2 py-4 lg:px-10 gap-4 flex flex-col justify-center items-center box-border">

        <Nav icons={[
          'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/configuracoes.svg',
          { url: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/notificacoes.svg', onClick: () => navigate('/lembretes') },
        ]} />

        <div className="grid grid-cols-1 gap-2 text-center justify-center items-center max-w-sm text-sm w-full">
          <h2 className="titulos text-lg">MENSTRUACAO</h2>
          <p>{textoStatus}</p>
          <p>{textoProxima}</p>
          <div className="max-w-md w-full">
            <Buttons
              text="registrar menstruacao"
              onClick={() => navigate('/calendar?mode=register')}
            />
          </div>
        </div>

        <div className="w-full max-w-full overflow-hidden block md:contents">
          <div className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-4 w-full no-scrollbar md:grid md:grid-cols-4 md:overflow-x-visible">

            <div className="snap-center flex-shrink-0 w-[80vw] md:w-full">
              <Cards title="DIA DO CICLO" number={diaCicloStr} icons={[
                "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/ciclo.svg"
              ]} />
            </div>

            <div className="snap-center flex-shrink-0 w-[80vw] md:w-full">
              <Cards title="PERIODO FERTIL EM" number={fertil} icons={[
                "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/fertil.svg"
              ]} />
            </div>

            <div className="snap-center flex-shrink-0 w-[80vw] md:w-full">
              <Cards title="OVULACAO EM" number={ovulacao} icons={[
                "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/ovulacao.svg"
              ]} />
            </div>

            <div className="snap-center flex-shrink-0 w-[80vw] md:w-full">
              <Cards title="PROX MENSTRUACAO EM" number={proxMenstr} icons={[
                "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/menstruacao.svg"
              ]} />
            </div>

          </div>
        </div>

        <Cards1 title="MODO PARCEIRO" text="Sincronize seu ritmo e seus momentos com seu parceiro." icons={[
          "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/seta-direita.svg"
        ]} />

        <CardsWithButton title="COMO VOCE ESTA SE SENTINDO HOJE??" text="Me conta mais sobre o seu corpo para obtermos uma analise" icons={[
          "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/star-happy.svg"
        ]} />

        <div className="w-full">
          <CardsWithButton title="MEUS CICLOS" text="21 ciclos registrados" icons={[
            "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/star-happy.svg"
          ]} />
        </div>

        <div className="pb-24">
          <NavMenu
            icons={[
              { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/flor.svg',       path: '/home',     label: 'INICIO' },
              { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/calendario.svg', path: '/calendar', label: 'CICLO' },
              { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/adicionar.svg',  path: '/novo',     label: 'ADICIONAR' },
              { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/coracao.svg',    path: '/saude',    label: 'SAUDE' },
              { iconUrl: 'https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/grafico.svg',    path: '/graficos', label: 'GRAFICOS' },
            ]}
          />
        </div>
      </div>
    </main>
  );
}
