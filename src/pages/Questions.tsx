import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase/supabase';

const STEP_TITLES = ['SOBRE VOCÊ', 'SEU CICLO', 'DETALHES'];
const STEP_SUBTITLES = [
  'Vamos começar com algumas informações básicas',
  'Me conta sobre o seu ciclo menstrual',
  'Últimos detalhes — todos opcionais!',
];

function StepBar({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex gap-2 items-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 rounded-full transition-all duration-500 ${
            i + 1 <= current ? 'bg-[#FF4A7F]' : 'bg-white/50'
          } ${i + 1 === current ? 'flex-3' : 'flex-1'}`}
        />
      ))}
    </div>
  );
}

function FieldLabel({ children, optional }: { children: React.ReactNode; optional?: boolean }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest titulos">
        {children}
      </span>
      {optional && (
        <span className="text-[9px] bg-pink-50 text-[#FF4A7F] px-2 py-0.5 rounded-full font-medium">
          opcional
        </span>
      )}
    </div>
  );
}

function DateField({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-4 focus-within:border-[#FF4A7F] transition-colors duration-200">
        <input
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className="w-full bg-transparent text-gray-800 text-base font-semibold outline-none"
          style={{ colorScheme: 'light' }}
        />
      </div>
    </div>
  );
}

function CounterField({
  label,
  value,
  onChange,
  min,
  max,
  unit,
  optional,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  unit: string;
  optional?: boolean;
}) {
  return (
    <div>
      <FieldLabel optional={optional}>{label}</FieldLabel>
      <div className="flex items-center gap-4 bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          className="w-11 h-11 rounded-full bg-[#FF4A7F] text-white text-2xl font-light flex items-center justify-center shadow active:scale-95 transition-transform select-none"
        >
          −
        </button>
        <div className="flex-1 text-center">
          <span className="text-3xl font-bold text-gray-800">{value}</span>
          <span className="text-sm text-gray-400 ml-2">{unit}</span>
        </div>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          className="w-11 h-11 rounded-full bg-[#FF4A7F] text-white text-2xl font-light flex items-center justify-center shadow active:scale-95 transition-transform select-none"
        >
          +
        </button>
      </div>
    </div>
  );
}

const VOLUME_OPTIONS = [
  { value: 'leve', label: 'LEVE' },
  { value: 'medio', label: 'MÉDIO' },
  { value: 'intenso', label: 'INTENSO' },
];

function VolumeField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <FieldLabel optional>VOLUME DO FLUXO</FieldLabel>
      <div className="flex gap-2 bg-gray-50 border-2 border-gray-100 rounded-2xl p-1.5">
        {VOLUME_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(value === opt.value ? '' : opt.value)}
            className={`flex-1 py-3 rounded-xl text-[9px] titulos font-bold transition-all duration-200 ${
              value === opt.value
                ? 'bg-[#FF4A7F] text-white shadow-md'
                : 'text-gray-400 hover:text-gray-500'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Toggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <div
      onClick={onToggle}
      className={`w-12 h-6 rounded-full cursor-pointer relative transition-colors duration-300 ${
        active ? 'bg-[#FF4A7F]' : 'bg-gray-200'
      }`}
    >
      <div
        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-300 ${
          active ? 'right-1' : 'left-1'
        }`}
      />
    </div>
  );
}

function OvulacaoField({
  value,
  onChange,
  autoCalc,
  onToggleAuto,
  calculatedDate,
}: {
  value: string;
  onChange: (v: string) => void;
  autoCalc: boolean;
  onToggleAuto: () => void;
  calculatedDate: string;
}) {
  const formattedCalc = calculatedDate
    ? new Date(calculatedDate + 'T00:00:00').toLocaleDateString('pt-BR')
    : null;

  return (
    <div>
      <FieldLabel optional>OVULAÇÃO</FieldLabel>
      <div
        className={`flex items-center justify-between bg-gray-50 border-2 rounded-2xl px-4 py-4 transition-colors duration-200 ${
          autoCalc ? 'border-[#FF4A7F]' : 'border-gray-100'
        }`}
      >
        <div>
          <p className="text-sm font-semibold text-gray-700">Calcular automaticamente</p>
          {autoCalc && formattedCalc && (
            <p className="text-xs text-[#FF4A7F] mt-0.5 font-medium">~ {formattedCalc}</p>
          )}
          {!autoCalc && (
            <p className="text-xs text-gray-400 mt-0.5">inserir data manualmente</p>
          )}
        </div>
        <Toggle active={autoCalc} onToggle={onToggleAuto} />
      </div>
      {!autoCalc && (
        <div className="mt-2 bg-gray-50 border-2 border-gray-100 rounded-2xl px-4 py-4 focus-within:border-[#FF4A7F] transition-colors duration-200">
          <input
            type="date"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent text-gray-800 text-base font-semibold outline-none"
            style={{ colorScheme: 'light' }}
          />
        </div>
      )}
    </div>
  );
}

function calcularOvulacao(lastPeriod: string, ciclo: number): string {
  if (!lastPeriod) return '';
  const date = new Date(lastPeriod + 'T00:00:00');
  date.setDate(date.getDate() + (ciclo - 14));
  return date.toISOString().split('T')[0];
}

export default function Questions() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [dataUltimaMenstruacao, setDataUltimaMenstruacao] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [duracaoCiclo, setDuracaoCiclo] = useState(28);
  const [volumeFluxo, setVolumeFluxo] = useState('');
  const [duracaoMenstruacao, setDuracaoMenstruacao] = useState(5);
  const [dataOvulacao, setDataOvulacao] = useState('');
  const [autoOvulacao, setAutoOvulacao] = useState(true);
  const [carregando, setCarregando] = useState(false);

  const calculatedOvulacao = calcularOvulacao(dataUltimaMenstruacao, duracaoCiclo);

  const handleProximo = () => {
    if (step === 1 && (!dataUltimaMenstruacao || !dataNascimento)) {
      alert('Por favor, preencha os campos obrigatórios.');
      return;
    }
    setStep((s) => s + 1);
  };

  const handleVoltar = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    setCarregando(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const ovulacao = autoOvulacao ? calculatedOvulacao : dataOvulacao;

      const { error } = await supabase.from('perfis_ciclo').upsert({
        id: user.id,
        data_ultima_menstruacao: dataUltimaMenstruacao,
        data_nascimento: dataNascimento,
        duracao_ciclo: duracaoCiclo,
        duracao_fluxo: duracaoMenstruacao,
        volume_fluxo: volumeFluxo || null,
        data_ovulacao: ovulacao || null,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;
      navigate('/home');
    } catch (err: any) {
      alert(`Erro ao salvar: ${err.message}`);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="bg-[#FFB5C6] min-h-screen flex flex-col px-5 pt-10 pb-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-5">
          {step > 1 && (
            <button
              type="button"
              onClick={handleVoltar}
              className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center text-gray-600 text-sm active:scale-95 transition-transform"
            >
              ←
            </button>
          )}
          <div className="flex-1">
            <StepBar current={step} total={3} />
          </div>
          <span className="text-xs text-gray-500 font-medium">{step}/3</span>
        </div>

        <p className="titulos text-[11px] text-[#FF4A7F]">{STEP_TITLES[step - 1]}</p>
        <p className="text-sm text-gray-600 mt-2 font-medium leading-snug">
          {STEP_SUBTITLES[step - 1]}
        </p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-3xl shadow-xl p-6 flex flex-col gap-6 flex-1">
        {step === 1 && (
          <>
            <DateField
              label="ÚLTIMO DIA DE MENSTRUAÇÃO"
              value={dataUltimaMenstruacao}
              onChange={setDataUltimaMenstruacao}
              required
            />
            <DateField
              label="DATA DE NASCIMENTO"
              value={dataNascimento}
              onChange={setDataNascimento}
              required
            />
          </>
        )}

        {step === 2 && (
          <>
            <CounterField
              label="DURAÇÃO DO CICLO"
              value={duracaoCiclo}
              onChange={setDuracaoCiclo}
              min={14}
              max={60}
              unit="dias"
              optional
            />
            <VolumeField value={volumeFluxo} onChange={setVolumeFluxo} />
          </>
        )}

        {step === 3 && (
          <>
            <CounterField
              label="DURAÇÃO DA MENSTRUAÇÃO"
              value={duracaoMenstruacao}
              onChange={setDuracaoMenstruacao}
              min={1}
              max={14}
              unit="dias"
              optional
            />
            <OvulacaoField
              value={dataOvulacao}
              onChange={setDataOvulacao}
              autoCalc={autoOvulacao}
              onToggleAuto={() => setAutoOvulacao((v) => !v)}
              calculatedDate={calculatedOvulacao}
            />
          </>
        )}
      </div>

      {/* Button */}
      <button
        type="button"
        onClick={step < 3 ? handleProximo : handleSubmit}
        disabled={carregando}
        className="mt-6 w-full py-4 rounded-2xl bg-[#FF4A7F] text-white titulos text-sm shadow-[0_6px_0_#cc2d5e] active:shadow-[0_2px_0_#cc2d5e] active:translate-y-1 transition-all disabled:opacity-60"
      >
        {step < 3 ? 'PRÓXIMO' : carregando ? 'SALVANDO...' : 'FINALIZAR'}
      </button>
    </main>
  );
}
