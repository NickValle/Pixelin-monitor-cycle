import { Buttons } from "./Buttons";

type CardProps = {
  title: string;
  text: string;
  icons: string[];
};

export function CardsWithButton({ title, text, icons }: CardProps) {
  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 gap-4  grid grid-cols-1  w-full max-w-full box-border ">
      <h3 className="titulos text-xl md:text-3xl break-words">{title}</h3>
      <p className="text-base md:text-lg text-gray-700 break-words">{text}</p>
      
      <div className="flex items-center gap-2">
        {icons.map((icon, index) => (
          <img key={index} src={icon} alt={`icon-${index}`} className="w-10 h-10 md:w-16 md:h-16 object-contain" />
        ))}
      </div>
      
      <div className="w-full mt-2">
        <Buttons text='teste'/>
      </div>
    </div>
  );
}