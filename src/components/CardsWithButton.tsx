import { Buttons } from "./Buttons";

type CardProps = {
    title: string;
    text: string;
    icon: string;

};

export function CardsWithButton({title, text, icons} : CardProps) {
  return (
    <div className="bg-white p-8 gap-6 border-3 grid grid-cols-1 rounded-2xl border-[#383838]">
        <h3 className="titulos text-3xl">{title}</h3>
        <p className="text-lg">{text}</p>
        {icons.map((icon, index) => (
        <img key={index} src={icon} alt={`icon-${index}`} className="w-16 h-16" />
      ))}
        <Buttons text='teste'/>
    </div>
  );
}