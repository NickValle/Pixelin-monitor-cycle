type CardProps = {
  title: string;
  number: string;
  icons: string[];
};

export function Cards({ title, number, icons }: CardProps) {
  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 flex-shrink-0 w-full flex flex-col justify-between gap-4 text-center ">
      <p className="titulos text-base lg:text-md">{title}</p>
      <h3 className="titulos text-base lg:text-5xl my-2">{number}</h3>

      <div className="flex items-center justify-center gap-2 mt-auto">
        {icons.map((icon, index) => (
          <img key={index} src={icon} alt={`icon-${index}`} className="w-6 h-6 lg:w-16 lg:h-16 object-contain" />
        ))}
      </div>
    </div>
  );
}