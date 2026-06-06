import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase/supabase';
import { ButtonsPixel } from '../components/ButtonsPixel';
import Input from '../components/Input';

interface QuestionsProps {
    onSaveSucess?: () => void;
}

export default function Questions({ onSaveSucess = () => { } }: QuestionsProps) {
    const navigate = useNavigate();
    const [dataUltimaMenstruacao, setDataUltimaMenstruacao] = useState<string>('');
    const [duracaoCiclo, setDuracaoCiclo] = useState<number>(28);
    const [duracaoMenstruacao, setDuracaoMenstruacao] = useState<number>(5);
    const [carregando, setCarregando] = useState<boolean>(false);

    useEffect(() => {
        async function carregarDados() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('perfis_ciclo')
                .select('*')
                .eq('id', user.id)
                .single();

            if (data && !error) {
                setDataUltimaMenstruacao(data.data_ultima_menstruacao);
                setDuracaoCiclo(data.duracao_ciclo);
                setDuracaoMenstruacao(data.duracao_fluxo ?? 5);
            }
        }

        carregarDados();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setCarregando(true);

        try {
            const { data: { user }, error: authError } = await supabase.auth.getUser();

            console.log("➡️ Usuário capturado no clique:", user);
            console.log("➡️ Erro de autenticação se houver:", authError);

            if (!user) throw new Error('Usuário não autenticado.');

            const { error } = await supabase
                .from('perfis_ciclo')
                .upsert({
                    id: user.id,
                    data_ultima_menstruacao: dataUltimaMenstruacao,
                    duracao_ciclo: duracaoCiclo,
                    duracao_fluxo: duracaoMenstruacao,
                    updated_at: new Date().toISOString(),
                });

            if (error) throw error;

            onSaveSucess();
            navigate('/home');
        } catch (error: any) {
            alert(`Erro ao salvar dados: ${error.message}`);
        } finally {
            setCarregando(false);
        }
    };

    return (
        <main className="bg-[#FFB5C6] min-h-screen grid place-items-center">
            <div className=" grid grid-cols-2 p-6 ">
                <div>
                    <h2></h2>
                    <p></p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Data da última menstruação</label>
                            <Input
                                type="date"
                                placeholder=""
                                value={dataUltimaMenstruacao}
                                onChange={(e) => setDataUltimaMenstruacao(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Duração do ciclo (dias)</label>
                            <Input
                                type="number"
                                placeholder=""
                                value={String(duracaoCiclo)}
                                onChange={(e) => setDuracaoCiclo(Number(e.target.value))}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Duração da menstruação (dias)</label>
                            <Input
                                type="number"
                                placeholder=""
                                value={String(duracaoMenstruacao)}
                                onChange={(e) => setDuracaoMenstruacao(Number(e.target.value))}
                            />
                        </div>
                        <ButtonsPixel
                            type="submit"
                            disabled={carregando}
                            className=""
                            text={carregando ? 'Salvando...' : 'Salvar Dados'}
                        />
                    </form>

                </div>
            </div>
        </main>

    );
}