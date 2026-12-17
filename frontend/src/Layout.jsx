import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

export default function Layout() {
  const location = useLocation();
  const { user, backToTaurus } = useAuth();
  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-700 bg-gray-800/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="font-display font-semibold text-xl text-white hover:text-indigo-300 transition-colors"
          >
            ForkLog
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/"
              className={`text-sm font-medium ${
                isActive("/") &&
                !location.pathname.match(/\/cook\/|\/import|\/create|\/meals/)
                  ? "text-indigo-400"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              My recipes
            </Link>
            <Link
              to="/meals"
              className={`text-sm font-medium ${
                isActive("/meals")
                  ? "text-indigo-400"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              My meals
            </Link>
            <Link
              to="/import"
              className={`text-sm font-medium ${
                isActive("/import")
                  ? "text-indigo-400"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Import
            </Link>
            {user && (
              <span className="text-sm text-gray-400">{user.username}</span>
            )}
            <button
              type="button"
              onClick={backToTaurus}
              className="text-sm font-medium text-gray-400 hover:text-white"
            >
              Taurus Holdings
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
