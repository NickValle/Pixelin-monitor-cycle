import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../supabase/supabase';
import { format, addDays, subDays, startOfMonth, getDaysInMonth, getDay, differenceInCalendarDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, Drop, Flower, Star } from 'phosphor-react';
import { ButtonsPixel } from '../components/ButtonsPixel';
import PixelBubble from '../components/PixelBubble';
import { useNavigate } from 'react-router-dom';

interface CalendarProps {
    onVoltar?: () => void;
}

export default function Calendar({ onVoltar }: CalendarProps) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const modoRegistro = searchParams.get('mode') === 'register';
    const [dadosDoBanco, setDadosDoBanco] = useState<any>(null);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [inicioSelecionado, setInicioSelecionado] = useState<Date | null>(null);
    const [fimSelecionado, setFimSelecionado] = useState<Date | null>(null);
    const [salvando, setSalvando] = useState(false);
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

    const verificarDiaCiclo = (dataAtual: Date) => {
        if (!dadosDoBanco) return { isMest: false, isFertil: false, isOvulacao: false };

        const [ano, mes, dia] = dadosDoBanco.data_ultima_menstruacao.split('-').map(Number);
        const dataBaseOriginal = new Date(ano, mes - 1, dia);
        const duracaoCiclo = dadosDoBanco.duracao_ciclo;
        const duracaoFluxo = dadosDoBanco.duracao_fluxo ?? 5;

        if (dataAtual < dataBaseOriginal) {
            return { isMest: false, isFertil: false, isOvulacao: false };
        }

        const diferencaDias = Math.floor((dataAtual.getTime() - dataBaseOriginal.getTime()) / (1000 * 60 * 60 * 24));
        const diaCicloAtual = (diferencaDias % duracaoCiclo) + 1;
        const isMest = diaCicloAtual >= 0 && diaCicloAtual < duracaoFluxo;

        const diaExatoOvulacao = duracaoCiclo - 14;
        const isOvulacao = diaCicloAtual === diaExatoOvulacao;

        const inicioPeriodoFertil = diaExatoOvulacao - 5;
        const fimPeriodoFertil = diaExatoOvulacao + 1;
        const isFertil = diaCicloAtual >= inicioPeriodoFertil && diaCicloAtual <= fimPeriodoFertil && !isOvulacao;

        return { isMest, isFertil, isOvulacao };
    };

    const dataReferencia = dadosDoBanco
        ? new Date(
            Number(dadosDoBanco.data_ultima_menstruacao.split('-')[0]),
            Number(dadosDoBanco.data_ultima_menstruacao.split('-')[1]) - 1,
            Number(dadosDoBanco.data_ultima_menstruacao.split('-')[2])
        )
        : new Date();

    const mesesExibicao = Array.from({ length: 12 }, (_, i) =>
        startOfMonth(new Date(dataReferencia.getFullYear(), i, 1))
    );

    const handleCliqueDia = (dataAtual: Date) => {
        if (!modoRegistro) return;

        if (!inicioSelecionado || fimSelecionado) {
            setInicioSelecionado(dataAtual);
            setFimSelecionado(null);
            return;
        }

        const inicio = inicioSelecionado <= dataAtual ? inicioSelecionado : dataAtual;
        const fim = inicioSelecionado <= dataAtual ? dataAtual : inicioSelecionado;

        setInicioSelecionado(inicio);
        setFimSelecionado(fim);
    };

    const handleRegistrar = async () => {
        if (!inicioSelecionado) {
            alert('Escolha pelo menos o dia de início da menstruação.');
            return;
        }

        try {
            setSalvando(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Usuário não autenticado.');

            const duracaoFluxo = fimSelecionado
                ? differenceInCalendarDays(fimSelecionado, inicioSelecionado) + 1
                : dadosDoBanco?.duracao_fluxo ?? 5;

            const { error } = await supabase
                .from('perfis_ciclo')
                .upsert({
                    id: user.id,
                    data_ultima_menstruacao: format(inicioSelecionado, 'yyyy-MM-dd'),
                    duracao_ciclo: dadosDoBanco?.duracao_ciclo ?? 28,
                    duracao_fluxo: duracaoFluxo,
                    updated_at: new Date().toISOString(),
                });

            if (error) throw error;
            alert('Ciclo registrado com sucesso!');
            navigate('/home');
        } catch (error: any) {
            alert(`Erro ao salvar dados: ${error.message}`);
        } finally {
            setSalvando(false);
        }
    };

    if (carregando) {
        return <div className="text-center font-mono py-20 text-gray-500">Buscando seu ciclo...</div>;
    }

    return (
        <div className="mx-auto min-h-screen bg-white p-4 lg:max-w-7xl lg:px-8">
            <header className="flex items-center mb-6">
                <div className='flex items-center'>
                    {onVoltar && (
                        <button onClick={onVoltar} className=" hover:opacity-70 p-2">
                            <ArrowLeft size={24} weight="bold" />
                        </button>
                    )}
                    <span className="text-lg titulos font-bold ml-2">Bucetalendario</span>
                </div>
            </header>

            {modoRegistro && (
                <div className='mb-8'>
                    <PixelBubble>Não sabe o último dia? Apenas selecione a data em que a sua menstruação começou.</PixelBubble>
                </div>

            )}

            <div className="flex-1 space-y-8 overflow-y-auto pr-1 lg:overflow-visible lg:grid lg:grid-cols-2 lg:gap-8 xl:grid-cols-3">
                {mesesExibicao.map((primeiroDiaMes, idxMes) => {
                    const totalDias = getDaysInMonth(primeiroDiaMes);
                    const primeiroDiaSemana = getDay(primeiroDiaMes);
                    const nomeMes = format(primeiroDiaMes, 'MMMM', { locale: ptBR }).toUpperCase();

                    return (
                        <div key={idxMes} className="border-b border-gray-100 pb-4 last:border-none">
                            <h2 className="text-center titulos text-base mb-4 tracking-widest">{nomeMes}</h2>

                            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-gray-400 mb-3">
                                {diasDaSemana.map(d => <div key={`${idxMes}-${d}`}>{d}</div>)}
                            </div>

                            <div className="grid grid-cols-7 text-center items-center gap-y-3">
                                {Array.from({ length: primeiroDiaSemana }).map((_, i) => <div key={`e-${i}`} />)}

                                {Array.from({ length: totalDias }).map((_, i) => {
                                    const diaNum = i + 1;
                                    const dataAtual = new Date(primeiroDiaMes.getFullYear(), primeiroDiaMes.getMonth(), diaNum);

                                    let { isMest, isFertil, isOvulacao } = verificarDiaCiclo(dataAtual);
                                    const selecionado = inicioSelecionado && fimSelecionado
                                        ? dataAtual >= inicioSelecionado && dataAtual <= fimSelecionado
                                        : inicioSelecionado && dataAtual.getTime() === inicioSelecionado.getTime();

                                    let bgClass = 'bg-transparent';
                                    if (isMest) bgClass = 'bg-red-300 text-black';
                                    if (isFertil) bgClass = 'bg-green-200 text-black';
                                    if (isOvulacao) bgClass = 'bg-yellow-200 text-black';
                                    if (selecionado) bgClass = 'bg-pink-400 text-black';

                                    return (
                                        <button
                                            key={diaNum}
                                            type="button"
                                            onClick={() => handleCliqueDia(dataAtual)}
                                            className="flex flex-col items-center rounded-xl p-1 transition hover:bg-pink-50"
                                        >
                                            <span className="text-sm font-black mb-0.5 titulos">{diaNum}</span>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${bgClass}`}>
                                                {/* Se for Menstruação, mostra a sua imagem customizada */}
                                                {isMest && (
                                                    <img
                                                        src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/menstruacao.svg"
                                                        alt="Menstruação"
                                                        className="w-5 h-5 object-contain"
                                                    />
                                                )}

                                                {/* Se for Período Fértil, mostra a sua imagem customizada */}
                                                {isFertil && (
                                                    <img
                                                        src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/fertil.svg"
                                                        alt="Fértil"
                                                        className="w-5 h-5 object-contain"
                                                    />
                                                )}

                                                {/* Se for Ovulação, mostra a sua imagem customizada */}
                                                {isOvulacao && (
                                                    <img
                                                        src="https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/icons/ovulacao.svg"
                                                        alt="Ovulação"
                                                        className="w-5 h-5 object-contain"
                                                    />
                                                )}

                                                {/* Se não for nenhum, mantém o círculo vazio original */}
                                                {!isMest && !isFertil && !isOvulacao && (
                                                    <div className="w-5 h-5 rounded-full border border-gray-200" />
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>

            {modoRegistro && (
                <div className="mt-6 flex justify-center">
                    <ButtonsPixel
                        type="button"
                        onClick={handleRegistrar}
                        disabled={salvando}
                        text={salvando ? 'Registrando...' : 'Registrar'}
                    />
                </div>
            )}
        </div>
    );
};