import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// ── Componentes internos ──────────────────────────────────────────────────────

function Toggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <div
      onClick={onToggle}
      className={`w-11 h-6 rounded-full cursor-pointer relative transition-colors duration-300 shrink-0 ${
        active ? 'bg-[#FF4A7F]' : 'bg-gray-300'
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

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="titulos text-[10px] text-black mt-6 mb-2 px-1">{children}</h2>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="bg-white rounded-2xl overflow-hidden">{children}</div>;
}

function Divider() {
  return <div className="h-px bg-gray-100 mx-4" />;
}

function ToggleRow({
  title,
  desc,
  active,
  onToggle,
  last,
}: {
  title: string;
  desc: string;
  active: boolean;
  onToggle: () => void;
  last?: boolean;
}) {
  return (
    <>
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex-1 mr-4">
          <p className="titulos text-[9px] text-black leading-snug">{title}</p>
          <p className="text-[10px] text-gray-500 mt-0.5 leading-snug">{desc}</p>
        </div>
        <Toggle active={active} onToggle={onToggle} />
      </div>
      {!last && <Divider />}
    </>
  );
}

// ── Modal Pílula ──────────────────────────────────────────────────────────────

function PillModal({
  inicial,
  onClose,
  onSave,
}: {
  inicial: { nome: string; tipo: 'continuo' | 'pausas' } | null;
  onClose: () => void;
  onSave: (nome: string, tipo: 'continuo' | 'pausas') => void;
}) {
  const [nome, setNome] = useState(inicial?.nome ?? '');
  const [tipo, setTipo] = useState<'continuo' | 'pausas' | ''>(inicial?.tipo ?? '');

  return (
    <>
      {/* Overlay escuro */}
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-x-5 top-1/2 -translate-y-1/2 z-50 bg-white rounded-3xl p-6 shadow-2xl">
        <h3 className="titulos text-[11px] text-center text-black mb-6">
          ADICIONAR PILULA
        </h3>

        <div className="space-y-5">
          <div>
            <label className="titulos text-[8px] text-gray-400 tracking-widest block mb-2">
              NOME DO ANTICONCEPCIONAL
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Yasmin, Diane..."
              className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#FF4A7F] transition-colors"
            />
          </div>

          <div>
            <label className="titulos text-[8px] text-gray-400 tracking-widest block mb-2">
              TIPO DE USO
            </label>
            <div className="flex gap-2 bg-gray-50 border-2 border-gray-100 rounded-xl p-1.5">
              {(['continuo', 'pausas'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTipo(opt)}
                  className={`flex-1 py-3 rounded-lg titulos text-[8px] transition-all duration-200 ${
                    tipo === opt
                      ? 'bg-[#FF4A7F] text-white shadow'
                      : 'text-gray-400 hover:text-gray-500'
                  }`}
                >
                  {opt === 'continuo' ? 'USO CONTINUO' : 'COM PAUSAS'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!nome.trim() || !tipo}
          onClick={() => onSave(nome.trim(), tipo as 'continuo' | 'pausas')}
          className="w-full mt-6 py-3.5 rounded-2xl bg-[#FF4A7F] text-white titulos text-[10px] shadow-[0_4px_0_#cc2d5e] active:shadow-[0_1px_0_#cc2d5e] active:translate-y-1 transition-all disabled:opacity-40"
        >
          SALVAR
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full mt-3 py-2 titulos text-[9px] text-gray-400"
        >
          CANCELAR
        </button>
      </div>
    </>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────

export default function Lembretes() {
  const navigate = useNavigate();

  // Menstruacao e fertilidade
  const [inicioMenstr, setInicioMenstr]         = useState(true);
  const [fimMenstr, setFimMenstr]               = useState(true);
  const [alertaRegistrar, setAlertaRegistrar]   = useState(true);
  const [alertaFertil, setAlertaFertil]         = useState(true);
  const [alertaOvulacao, setAlertaOvulacao]     = useState(true);

  // Medicamento – pílula
  const [modalAberto, setModalAberto]               = useState(false);
  const [pilula, setPilula]                         = useState<{ nome: string; tipo: 'continuo' | 'pausas' } | null>(null);
  const [horarios, setHorarios]                     = useState<string[]>([]);
  const [adicionandoHorario, setAdicionandoHorario] = useState(false);
  const [novoHorario, setNovoHorario]               = useState('08:00');
  const [alertaTomarPilula, setAlertaTomarPilula]   = useState(false);
  const [alertaRegistrarPilula, setAlertaRegistrarPilula] = useState(false);

  // Estilo de vida
  const [beberAgua, setBeberAgua]   = useState(false);
  const [comerFrutas, setComerFrutas] = useState(false);

  // Notificacao
  const [lembreteCiclo, setLembreteCiclo] = useState(false);

  const confirmarHorario = () => {
    if (!novoHorario) return;
    setHorarios((prev) => [...prev, novoHorario]);
    setAdicionandoHorario(false);
    setNovoHorario('08:00');
  };

  const removerHorario = (idx: number) =>
    setHorarios((prev) => prev.filter((_, i) => i !== idx));

  return (
    <>
      <main className="bg-[#FFB5C6] min-h-screen">

        {/* Header */}
        <div className="flex items-center px-4 pt-10 pb-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-8 h-8 flex items-center justify-center active:scale-90 transition-transform"
          >
            <span className="text-black text-lg">←</span>
          </button>
          <h1 className="flex-1 text-center titulos text-sm text-black">Lembretes</h1>
          <div className="w-8" />
        </div>

        {/* Conteúdo */}
        <div className="px-4 pb-16">

          {/* ── Menstruacao e fertilidade ── */}
          <SectionHeader>Menstruacao e fertilidade</SectionHeader>
          <Card>
            <ToggleRow title="Inicio da menstruacao"           desc="Me lembrar da proximidade da menstruacao"           active={inicioMenstr}    onToggle={() => setInicioMenstr(!inicioMenstr)} />
            <ToggleRow title="Fim da menstruacao"              desc="Me lembrar de registrar o fim da menstruacao"        active={fimMenstr}       onToggle={() => setFimMenstr(!fimMenstr)} />
            <ToggleRow title="Alerta pra registrar menstruacao" desc="Me lembrar de registrar o inicio da menstruacao"   active={alertaRegistrar} onToggle={() => setAlertaRegistrar(!alertaRegistrar)} />
            <ToggleRow title="Alerta de fertilidade"           desc="Me lembrar da proximidade dos dias ferteis"         active={alertaFertil}    onToggle={() => setAlertaFertil(!alertaFertil)} />
            <ToggleRow title="Alerta de ovulacao"              desc="Me lembrar da proximidade dos dias de ovulacao"     active={alertaOvulacao}  onToggle={() => setAlertaOvulacao(!alertaOvulacao)} last />
          </Card>

          {/* ── Medicamento ── */}
          <SectionHeader>Medicamento</SectionHeader>
          <Card>

            {/* Pílula salva (exibe quando já existe) */}
            {pilula && (
              <>
                <div className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="titulos text-[9px] text-[#FF4A7F]">{pilula.nome}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {pilula.tipo === 'continuo' ? 'Uso contínuo' : 'Com pausas'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalAberto(true)}
                    className="titulos text-[8px] text-gray-400 underline"
                  >
                    EDITAR
                  </button>
                </div>
                <Divider />
              </>
            )}

            {/* Botão Adicionar Pílula */}
            <button
              type="button"
              onClick={() => setModalAberto(true)}
              className="w-full flex items-center justify-between px-4 py-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
            >
              <p className="titulos text-[9px] text-black">Adicionar Pilula</p>
              <span className="text-xl text-gray-400 font-light select-none">+</span>
            </button>
            <Divider />

            {/* Horários salvos */}
            {horarios.map((h, i) => (
              <React.Fragment key={i}>
                <div className="flex items-center justify-between px-4 py-3.5">
                  <p className="titulos text-[9px] text-[#FF4A7F]">{h}</p>
                  <button
                    type="button"
                    onClick={() => removerHorario(i)}
                    className="text-gray-300 text-xl leading-none hover:text-red-400 transition-colors"
                  >
                    ×
                  </button>
                </div>
                <Divider />
              </React.Fragment>
            ))}

            {/* Adicionar horário — transforma em time picker inline */}
            {adicionandoHorario ? (
              <>
                <div className="flex items-center justify-between px-4 py-4">
                  <p className="titulos text-[9px] text-black">Horario da Pilula</p>
                  <div className="flex items-center gap-3">
                    <input
                      type="time"
                      value={novoHorario}
                      onChange={(e) => setNovoHorario(e.target.value)}
                      className="titulos text-[#FF4A7F] text-sm bg-transparent outline-none cursor-pointer"
                      style={{ colorScheme: 'light' }}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={confirmarHorario}
                      className="w-6 h-6 rounded-full bg-[#FF4A7F] text-white text-xs flex items-center justify-center active:scale-90 transition-transform"
                    >
                      ✓
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdicionandoHorario(false)}
                      className="w-6 h-6 rounded-full bg-gray-200 text-gray-500 text-xs flex items-center justify-center active:scale-90 transition-transform"
                    >
                      ×
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAdicionandoHorario(true)}
                className="w-full flex items-center justify-between px-4 py-4 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <p className="titulos text-[9px] text-black">Adicionar horario da Pilula</p>
                <span className="text-xl text-gray-400 font-light select-none">+</span>
              </button>
            )}
            <Divider />

            <ToggleRow title="Alerta pra tomar pilula"      desc="Me lembrar de tomar a pilula"                    active={alertaTomarPilula}     onToggle={() => setAlertaTomarPilula(!alertaTomarPilula)} />
            <ToggleRow title="Alerta pra registrar pilula"  desc="Me lembrar de registrar que tomei a pilula"      active={alertaRegistrarPilula} onToggle={() => setAlertaRegistrarPilula(!alertaRegistrarPilula)} last />
          </Card>

          {/* ── Estilo de vida ── */}
          <SectionHeader>Estilo de vida</SectionHeader>
          <Card>
            <ToggleRow title="Beber agua"   desc="Me lembrar de beber agua durante o dia"  active={beberAgua}   onToggle={() => setBeberAgua(!beberAgua)} />
            <ToggleRow title="Comer frutas" desc="Me lembrar de comer frutas"              active={comerFrutas} onToggle={() => setComerFrutas(!comerFrutas)} last />
          </Card>

          {/* ── Notificacao ── */}
          <SectionHeader>Notificacao</SectionHeader>
          <Card>
            <ToggleRow
              title="Lembrete da fase do ciclo"
              desc="Receber uma notificacao quando mudar para outra fase do meu ciclo"
              active={lembreteCiclo}
              onToggle={() => setLembreteCiclo(!lembreteCiclo)}
              last
            />
          </Card>

        </div>
      </main>

      {/* Modal pílula (renderizado fora do main para o overlay cobrir tudo) */}
      {modalAberto && (
        <PillModal
          inicial={pilula}
          onClose={() => setModalAberto(false)}
          onSave={(nome, tipo) => {
            setPilula({ nome, tipo });
            setModalAberto(false);
          }}
        />
      )}
    </>
  );
}
