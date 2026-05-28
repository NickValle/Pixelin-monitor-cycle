type NavProps = {
    icon: string;
}

export function Nav ({icons} : NavProps ){
  return (
    <div className="bg-white p-8 border-3 rounded-2xl gap-280 grid grid-cols-2 justify-items-center border-[#383838]">
        {icons.map((icon, index) => (
        <img key={index} src={icon} alt={`icon-${index}`} className="w-16 h-16" />
      ))}
    </div>
  );
}