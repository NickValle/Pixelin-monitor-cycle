import {
  CloudRain,
  FlowerLotus,
  Heart,
  Lightning,
  Moon,
  Smiley,
  SmileySad,
  Sparkle,
} from "phosphor-react";
import { HUMORES, type HumorId } from "../lib/diario";


function IconeHumor({ humor }: { humor: HumorId }) {
  const props = { size: 20, weight: "bold" as const, "aria-hidden": true };
  switch (humor) {
    case "calma":
      return <FlowerLotus {...props} />;
    case "feliz":
      return <Smiley {...props} />;
    case "radiante":
      return <Sparkle {...props} />;
    case "sensivel":
      return <Heart {...props} />;
    case "cansada":
      return <Moon {...props} />;
    case "irritada":
      return <Lightning {...props} />;
    case "ansiosa":
      return <CloudRain {...props} />;
    case "triste":
      return <SmileySad {...props} />;
  }
}

export function SeletorHumor({
  valor,
  onChange,
  limite = 8,
}: {
  valor?: HumorId;
  onChange: (humor: HumorId) => void;
  limite?: number;
}) {
  return (
    <div className="choice-grid">
      {HUMORES.slice(0, limite).map((humor) => (
        <button
          key={humor.id}
          type="button"
          className="choice"
          aria-pressed={valor === humor.id}
          onClick={() => onChange(humor.id)}
        >
          <IconeHumor humor={humor.id} />
          <span>{humor.label}</span>
        </button>
      ))}
    </div>
  );
}
