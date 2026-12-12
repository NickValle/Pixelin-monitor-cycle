import { NavLink } from "react-router-dom";
import { PixelIcon } from "./ui";

export function BottomNav() {
  return (
    <div className="bottomnav-wrap">
      <nav className="bottomnav" aria-label="Navegação principal">
        <NavLink
          to="/home"
          end
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <PixelIcon nome="flor" size={22} className="pixel-icon-nav" />
          <span>Início</span>
        </NavLink>

        <NavLink
          to="/calendar"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <PixelIcon
            nome="calendario"
            size={22}
            className="pixel-icon-nav"
          />
          <span>Ciclo</span>
        </NavLink>

        <NavLink
          to="/registro"
          className={({ isActive }) =>
            `nav-center ${isActive ? "active" : ""}`
          }
          aria-label="Registrar hoje"
        >
          {({ isActive }) => (
            <>
              <span
                className={`nav-center-circle ${isActive ? "is-active" : ""}`}
              >
                <PixelIcon nome="adicionar" size={26} />
              </span>
              <span>Registrar</span>
            </>
          )}
        </NavLink>

        <NavLink
          to="/saude"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <PixelIcon
            nome="coracao"
            size={22}
            className="pixel-icon-nav"
          />
          <span>Saúde</span>
        </NavLink>

        <NavLink
          to="/graficos"
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          <PixelIcon
            nome="grafico"
            size={22}
            className="pixel-icon-nav"
          />
          <span>Insights</span>
        </NavLink>
      </nav>
    </div>
  );
}
