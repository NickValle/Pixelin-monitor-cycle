type CardProps = {
    title: string;
    number: string;
    icon: string;

};

export function Cards({title, number, icons} : CardProps) {
  return (
    <div className="bg-white p-8 border-3 gap-6 grid grid-cols-1 text-center rounded-2xl border-[#383838]">
        <p className="titulos text-md">{title}</p>
        <h3 className="titulos text-5xl">{number}</h3>
        {icons.map((icon, index) => (
        <img key={index} src={icon} alt={`icon-${index}`} className="w-16 h-16" />
      ))}
    </div>
  );
}