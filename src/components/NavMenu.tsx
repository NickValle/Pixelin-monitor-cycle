import { NavLink } from "react-router-dom";

type NavIcon = {
  iconUrl: string;
  path: string;
  label?: string;
};

interface NavMenuProps {
  icons: NavIcon[];
}

export function NavMenu({ icons }: NavMenuProps) {
  return (
    <div className="
      fixed bottom-4 left-1/2 -translate-x-1/2
      w-[calc(100%-2rem)] max-w-sm
      md:max-w-md
      bg-white
      px-3 py-2
      rounded-4xl
      border-2 border-black
      shadow-[0_4px_0_0_rgba(0,0,0,1)]
      flex items-center justify-around
      z-50
    ">
      {icons.map((icon, index) => (
        <NavLink
          key={index}
          to={icon.path}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-2xl transition-all duration-200 active:scale-90 min-w-12
            ${isActive
              ? 'bg-[#FFB5C6]'
              : 'opacity-40 hover:opacity-70 hover:bg-gray-50'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <img
                src={icon.iconUrl}
                alt={icon.label ?? `icon-${index}`}
                className={`object-contain transition-all duration-200 ${
                  isActive ? 'w-7 h-7 md:w-8 md:h-8' : 'w-6 h-6 md:w-7 md:h-7'
                }`}
              />
              {icon.label && (
                <span className={`titulos text-[6px] md:text-[7px] leading-none transition-all ${
                  isActive ? 'text-[#FF4A7F] opacity-100' : 'text-gray-400'
                }`}>
                  {icon.label}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </div>
  );
}
