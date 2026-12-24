import React from 'react';
import {
  Briefcase,
  Calculator,
  ChefHat,
  Database,
  Laptop,
  LogOut,
  Monitor,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Tablet,
  Utensils,
} from 'lucide-react';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import { ROLES } from './data/mockData';
import { LoginView } from './views/LoginView';
import { CustomerView } from './views/CustomerView';
import { WaiterView } from './views/WaiterView';
import { ChefView } from './views/ChefView';
import { AdminView } from './views/AdminView';
import { AccountantView } from './views/AccountantView';
import { InvoiceModal } from './components/InvoiceModal';

const ROLE_ICONS = {
  cliente: ShoppingBag,
  mesero: Utensils,
  cocina: ChefHat,
  admin: Briefcase,
  contador: Calculator,
};

function AppShell() {
  const {
    user,
    authLoading,
    storageMode,
    logout,
    activeRole,
    setActiveRole,
    mockupFrameMode,
    setMockupFrameMode,
    orders,
    stock,
    toast,
    resetDemo,
  } = useRestaurant();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E5E0D5] rounded-lg px-6 py-5 shadow-sm flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-[#0F2A24] text-[#C5A059] flex items-center justify-center font-display text-lg font-bold">
            S
          </div>
          <div className="text-xs">
            <p className="font-bold text-[#0F2A24]">Cargando Savora Suite...</p>
            <p className="text-[#5C6662]">Verificando sesión y estado operativo</p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginView />;
  }

  const effectiveRole = user.role === 'admin' ? activeRole : user.role;
  const visibleRoles =
    user.role === 'admin' ? ROLES : ROLES.filter((r) => r.id === user.role);

  const currentRoleMeta = ROLES.find((r) => r.id === effectiveRole) || ROLES[0];
  const kitchenPending = orders.filter(
    (o) => o.status === 'pendiente' || o.status === 'preparando'
  ).length;
  const waiterReady = orders.filter((o) => o.status === 'listo').length;
  const lowStockCount = stock.filter((s) => s.qty <= s.minQty).length;

  const getBadgeCount = (roleId) => {
    if (roleId === 'cocina' && kitchenPending > 0) return kitchenPending;
    if (roleId === 'mesero' && waiterReady > 0) return waiterReady;
    if (roleId === 'admin' && lowStockCount > 0) return lowStockCount;
    return null;
  };

  const renderRoleView = () => {
    switch (effectiveRole) {
      case 'cliente':
        return <CustomerView />;
      case 'mesero':
        return <WaiterView />;
      case 'cocina':
        return <ChefView />;
      case 'admin':
        return <AdminView />;
      case 'contador':
        return <AccountantView />;
      default:
        return <CustomerView />;
    }
  };

  const getDeviceIcon = () => {
    if (effectiveRole === 'cliente') return <Smartphone className="w-3.5 h-3.5 text-[#C5A059]" />;
    if (effectiveRole === 'mesero') return <Tablet className="w-3.5 h-3.5 text-[#C5A059]" />;
    if (effectiveRole === 'cocina') return <Monitor className="w-3.5 h-3.5 text-[#C5A059]" />;
    return <Laptop className="w-3.5 h-3.5 text-[#C5A059]" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#141917]">
      {/* Top Global Bar */}
      <header className="lg:sticky lg:top-0 z-40 bg-[#0F2A24] text-[#F6F4EF] border-b border-[#C5A059]/25 shadow-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-[#183D34] border border-[#C5A059]/50 flex items-center justify-center font-display text-xl font-bold text-[#C5A059]">
                S
              </div>
              <div>
                <h1 className="font-display text-xl font-bold tracking-wide leading-none">
                  SAVORA <span className="text-[#C5A059] font-normal italic">Suite</span>
                </h1>
                <p className="text-[10px] tracking-[0.15em] uppercase text-[#F6F4EF]/65 mt-0.5">
                  Gestión Integral de Restaurantes
                </p>
              </div>
            </div>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={() => setMockupFrameMode(!mockupFrameMode)}
                className="p-2 rounded-md bg-[#183D34] text-xs font-semibold border border-[#C5A059]/30 cursor-pointer"
                title="Alternar Marco Mockup"
              >
                <Monitor className="w-4 h-4 text-[#C5A059]" />
              </button>
              <button
                onClick={resetDemo}
                className="p-2 rounded-md bg-[#183D34] text-xs font-semibold border border-white/10 cursor-pointer"
                title="Reiniciar Demo"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={logout}
                className="p-2 rounded-md bg-[#8B2635] text-xs font-semibold cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Role Switcher Tabs (Admin sees all perspectives; each operational user sees their assigned role) */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 max-w-full">
            {visibleRoles.map((role) => {
              const Icon = ROLE_ICONS[role.id];
              const active = effectiveRole === role.id;
              const badge = getBadgeCount(role.id);
              return (
                <button
                  key={role.id}
                  onClick={() => setActiveRole(role.id)}
                  className={`relative px-3.5 py-2 rounded-md text-xs font-semibold flex items-center gap-2 transition shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C5A059] text-[#0F2A24] shadow-sm'
                      : 'bg-[#183D34]/80 text-[#F6F4EF]/85 hover:bg-[#183D34] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{role.label}</span>
                  {badge !== null && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-extrabold rounded-full leading-none ${
                        active
                          ? 'bg-[#0F2A24] text-[#C5A059]'
                          : 'bg-[#8B2635] text-white'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop User Profile, Mockup & Logout Controls */}
          <div className="hidden lg:flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#183D34] border border-white/10">
              <div className="w-6 h-6 rounded-full bg-[#C5A059] text-[#0F2A24] font-bold text-[10px] flex items-center justify-center">
                {user.avatarInitials}
              </div>
              <div className="text-left leading-tight">
                <p className="text-[11px] font-bold text-[#F6F4EF]">{user.fullName}</p>
                <p className="text-[9px] uppercase tracking-wider text-[#C5A059]">{user.role}</p>
              </div>
            </div>

            <button
              onClick={() => setMockupFrameMode(!mockupFrameMode)}
              className={`px-3 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                mockupFrameMode
                  ? 'bg-[#C5A059]/20 border-[#C5A059] text-[#C5A059]'
                  : 'bg-[#183D34] border-white/10 text-[#F6F4EF]/80 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              {mockupFrameMode ? 'Mockup: ON' : 'Mockup'}
            </button>
            <button
              onClick={resetDemo}
              className="px-3 py-2 rounded-md bg-[#183D34] hover:bg-[#1f4c41] border border-white/10 text-xs font-semibold flex items-center gap-1.5 text-[#F6F4EF]/85 transition cursor-pointer"
              title="Restablecer datos iniciales"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C5A059]" />
              Reiniciar
            </button>
            <button
              onClick={logout}
              className="px-3 py-2 rounded-md bg-[#8B2635]/90 hover:bg-[#8B2635] text-xs font-semibold flex items-center gap-1.5 text-white transition cursor-pointer"
              title="Cerrar sesión y cambiar usuario"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>
        </div>

        {/* Sub-strip explaining current role perspective */}
        <div className="bg-[#14352E] border-t border-white/5 px-4 sm:px-6 py-1.5">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#F6F4EF]/80">
            <div className="flex items-center gap-2">
              {getDeviceIcon()}
              <span className="font-semibold text-[#C5A059]">
                Perspectiva {currentRoleMeta.label} ({currentRoleMeta.deviceLabel}):
              </span>
              <span>{currentRoleMeta.description}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] text-[#F6F4EF]/75">
              <Database className="w-3 h-3 text-[#C5A059]" />
              {storageMode === 'neon-postgres'
                ? 'Conectado a Neon PostgreSQL'
                : 'Modo Demo Local (conecta DATABASE_URL para Neon DB)'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        className={`flex-1 transition-all ${
          mockupFrameMode ? 'mockup-backdrop py-6 px-3 sm:px-6' : 'py-6 px-4 sm:px-6'
        }`}
      >
        <div className="max-w-[1440px] mx-auto">
          {mockupFrameMode ? (
            <div
              className={`mx-auto rounded-xl border-4 lg:border-[10px] border-[#141917] bg-[#F6F4EF] shadow-2xl overflow-hidden transition-all ${
                effectiveRole === 'cliente'
                  ? 'max-w-[1100px]'
                  : effectiveRole === 'mesero'
                  ? 'max-w-[1220px]'
                  : 'max-w-full'
              }`}
            >
              <div className="bg-[#141917] text-[#F6F4EF]/75 px-4 py-2 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#8B2635]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C5A059]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2D6A4F]" />
                </div>
                <span className="font-mono text-[10px] bg-white/10 px-3 py-0.5 rounded-full">
                  savora.app/{effectiveRole} · {currentRoleMeta.deviceLabel}
                </span>
                <span className="text-[10px] text-[#C5A059] font-semibold">En vivo</span>
              </div>
              <div className="p-4 sm:p-6">{renderRoleView()}</div>
            </div>
          ) : (
            renderRoleView()
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-50 sm:max-w-sm bg-[#0F2A24] text-[#F6F4EF] border border-[#C5A059]/50 rounded-lg px-4 py-3 shadow-2xl flex items-start gap-3">
          <span
            className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
              toast.tone === 'burgundy'
                ? 'bg-[#8B2635]'
                : toast.tone === 'champagne'
                ? 'bg-[#C5A059]'
                : 'bg-[#74C69D]'
            }`}
          />
          <div className="text-xs">
            <p className="font-bold text-[#F6F4EF]">{toast.title}</p>
            {toast.detail && <p className="text-[#F6F4EF]/75 mt-0.5">{toast.detail}</p>}
          </div>
        </div>
      )}

      <InvoiceModal />
    </div>
  );
}

export default function App() {
  return (
    <RestaurantProvider>
      <AppShell />
    </RestaurantProvider>
  );
}
