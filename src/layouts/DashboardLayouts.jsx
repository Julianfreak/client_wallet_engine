export default function DashboardLayout({ children, activeView, setActiveView, onLogout }) {
  const views = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'transactions', label: 'Movimientos' },
    { id: 'profile', label: 'Mi Perfil' },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      {/* Barra de Navegación Superior */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 flex justify-between items-center shadow-md">
        <div className="flex items-center space-x-6">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
            Wallet Engine
          </h1>
          <nav aria-label="Navegación principal" className="hidden md:flex space-x-2">
            {views.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveView(id)}
                aria-current={activeView === id ? 'page' : undefined}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeView === id ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={onLogout}
          className="rounded-lg bg-red-600/20 border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-600 hover:text-white transition-colors"
        >
          Cerrar Sesión
        </button>
      </header>

      {/* Contenido Dinámico de la Vista Activa */}
      <main className="flex-1 p-6 pb-24 md:pb-6 max-w-7xl w-full mx-auto">
        {children}
      </main>

      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-50 flex border-t border-gray-700 bg-gray-800/95 px-2 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] backdrop-blur md:hidden"
      >
        {views.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveView(id)}
            aria-current={activeView === id ? 'page' : undefined}
            className={`flex min-h-12 flex-1 items-center justify-center rounded-lg px-2 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-400 ${
              activeView === id ? 'bg-blue-600/20 text-blue-300' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}