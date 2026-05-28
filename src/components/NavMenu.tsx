type NavProps = {
    icon: string;
}

export function NavMenu ({icon} : NavProps ){
  return (
    <div className="bg-white p-8 border-3 rounded-2xl gap-4 grid grid-cols-5 justify-items-center border-[#383838]">
        {icon.map((icon, index) => (
        <img key={index} src={icon} alt={`icon-${index}`} className="w-16 h-16" />
      ))}
    </div>
  );
}