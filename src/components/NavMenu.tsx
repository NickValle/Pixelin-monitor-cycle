import { NavLink } from "react-router-dom";

type NavIcons = {
    iconUrl: string;
    path: string;
}

interface NavMenuProps {
    icons: NavIcons[];
}

export function NavMenu ({icons} : NavMenuProps ){
  return (
    <div className="fixed w-[1472px] bg-white p-8 border-3 rounded-2xl gap-4 grid grid-cols-5 justify-items-center border-black">
        {icons.map((icon, index) => (
        <NavLink
          key={index}
          to={icon.path}
          className={({ isActive }) => `
            flex items-center justify-center p-2.5 rounded-2xl transition-all duration-200 active:scale-90
            ${isActive ? 'bg-pink-50 opacity-100 scale-105' : 'opacity-50 hover:opacity-80 hover:bg-gray-50'}
          `}>
          <img src={icon.iconUrl} alt={`icon-${index}`} className="w-16 h-16" />
        </NavLink>
      ))}
    </div>
  );
}