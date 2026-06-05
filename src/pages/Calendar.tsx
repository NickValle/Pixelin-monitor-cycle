import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase/supabase';
import { format, addDays, subDays, startOfMonth, getDaysInMonth, getDay, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, Drop, Flower, Star } from 'phosphor-react';

interface CalendarProps {
  onVoltar?: () => void;
}

export default function Calendar({ onVoltar }: CalendarProps) {
  const [dadosDoBanco, setDadosDoBanco] = useState<any>(null);
  const [carregando, setCarregando] = useState<boolean>(true);
  const diasDaSemana = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

  useEffect(() => {
    async function obterDadosDoCiclo() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('perfis_ciclo')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) setDadosDoBanco(data);
      setCarregando(false);
    }
    obterDadosDoCiclo();
  }, []);

  const calcularDatasCiclo = () => {
    if (!dadosDoBanco) return null;

    const [ano, mes, dia] = dadosDoBanco.data_ultima_menstruacao.split('-').map(Number);
    const dataInicio = new Date(ano, mes - 1, dia);
    const duracaoCiclo = dadosDoBanco.duracao_ciclo;
    const duracaoFluxo = dadosDoBanco.duracao_menstruacao ?? 5;

    const diasFluxoAtual: Date[] = [];
    for (let i = 0; i < duracaoFluxo; i++) {
      diasFluxoAtual.push(addDays(dataInicio, i));
    }

    const proximaMestInicio = addDays(dataInicio, duracaoCiclo);
    const diasProximaMest: Date[] = [];
    for (let i = 0; i < duracaoFluxo; i++) {
      diasProximaMest.push(addDays(proximaMestInicio, i));
    }

    const diaOvulacao = subDays(proximaMestInicio, 14);
    const diasPeriodoFertil: Date[] = [];
    for (let i = -5; i <= 1; i++) {
      diasPeriodoFertil.push(addDays(diaOvulacao, i));
    }

    return { diasFluxoAtual, diasProximaMest, diaOvulacao, diasPeriodoFertil, dataInicio };
  };

  const dadosCalculados = calcularDatasCiclo();
  const dataReferencia = dadosCalculados ? dadosCalculados.dataInicio : new Date();
  const mesesExibicao = [startOfMonth(dataReferencia), startOfMonth(addDays(startOfMonth(dataReferencia), 32))];

  if (carregando) {
    return <div className="text-center font-mono py-20 text-gray-500">Buscando seu ciclo...</div>;
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen flex flex-col p-4">
      <header className="flex items-center mb-6">
        <button onClick={onVoltar} className=" hover:opacity-70 p-2">
          <ArrowLeft size={24} weight="bold" />
        </button>
      </header>

      <div className="grid grid-cols-7 text-center text-sm font-bold text-gray-400 mb-4">
        {diasDaSemana.map(d => <div key={d}>{d}</div>)}
      </div>

      <div className="flex-1 space-y-8 overflow-y-auto">
        {mesesExibicao.map((primeiroDiaMes, idxMes) => {
          const totalDias = getDaysInMonth(primeiroDiaMes);
          const primeiroDiaSemana = getDay(primeiroDiaMes);
          const nomeMes = format(primeiroDiaMes, 'MMM', { locale: ptBR }).toUpperCase();

          return (
            <div key={idxMes} className="border-b border-gray-100 pb-4 last:border-none">
              <h2 className="text-center titulos text-base mb-4 tracking-widest">{nomeMes}</h2>
              
              <div className="grid grid-cols-7 text-center items-center gap-y-3">
                {Array.from({ length: primeiroDiaSemana }).map((_, i) => <div key={`e-${i}`} />)}

                {Array.from({ length: totalDias }).map((_, i) => {
                  const diaNum = i + 1;
                  const dataAtual = new Date(primeiroDiaMes.getFullYear(), primeiroDiaMes.getMonth(), diaNum);
                  
                  let isMest = false, isFertil = false, isOvulacao = false;

                  if (dadosCalculados) {
                    isMest = dadosCalculados.diasFluxoAtual.some(d => isSameDay(d, dataAtual)) || 
                             dadosCalculados.diasProximaMest.some(d => isSameDay(d, dataAtual));
                    isOvulacao = isSameDay(dadosCalculados.diaOvulacao, dataAtual);
                    isFertil = dadosCalculados.diasPeriodoFertil.some(d => isSameDay(d, dataAtual)) && !isOvulacao;
                  }

                  let bgClass = 'bg-transparent';
                  if (isMest) bgClass = 'bg-red-100 text-black';
                  if (isFertil) bgClass = 'bg-green-100 text-black';
                  if (isOvulacao) bgClass = 'bg-yellow-100 text-black';

                  return (
                    <div key={diaNum} className="flex flex-col items-center">
                      <span className="text-sm font-black mb-0.5 titulos">{diaNum}</span>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${bgClass}`}>
                        {isMest && <Drop size={14} weight="fill" className="text-red-500" />}
                        {isFertil && <Flower size={14} weight="bold" className="text-green-600" />}
                        {isOvulacao && <Star size={14} weight="fill" className="text-yellow-500" />}
                        {!isMest && !isFertil && !isOvulacao && <div className="w-5 h-5 rounded-full border border-gray-200" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}