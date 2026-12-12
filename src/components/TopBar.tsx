import { Link } from "react-router-dom";
import { PixelIcon } from "./ui";

export function Brand({ to = "/home" }: { to?: string }) {
  return (
    <Link to={to} className="brand" aria-label="Pixelin — início">
      <span className="brand-mark">
        <img src="/favicon.svg" alt="" aria-hidden="true" />
      </span>
      <span>pixelin</span>
    </Link>
  );
}

export function TopBar() {
  return (
    <header className="topbar">
      <Brand />
      <div className="topbar-actions">
        <Link
          to="/lembretes"
          className="icon-btn"
          aria-label="Lembretes"
          title="Lembretes"
        >
          <PixelIcon nome="notificacoes" size={22} adaptavel />
        </Link>
        <Link
          to="/configuracoes"
          className="icon-btn"
          aria-label="Configurações"
          title="Configurações"
        >
          <PixelIcon nome="configuracoes" size={22} adaptavel />
        </Link>
      </div>
    </header>
  );
}
