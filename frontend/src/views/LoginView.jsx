import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  ChefHat,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShoppingBag,
  Sparkles,
  User,
  UserPlus,
  Utensils,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useRestaurant } from '../context/RestaurantContext';

const EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

const ROLE_META = {
  cliente: {
    label: 'Cliente',
    defaultArea: 'Cliente Web',
    icon: ShoppingBag,
    badgeClass: 'bg-[#2D6A4F]/15 text-[#2D6A4F] border-[#2D6A4F]/30',
  },
  mesero: {
    label: 'Mesero',
    defaultArea: 'Salón Principal',
    icon: Utensils,
    badgeClass: 'bg-[#0F2A24]/10 text-[#0F2A24] border-[#0F2A24]/25',
  },
  cocina: {
    label: 'Cocina',
    defaultArea: 'Cocina & Pase',
    icon: ChefHat,
    badgeClass: 'bg-[#8B2635]/15 text-[#8B2635] border-[#8B2635]/30',
  },
  admin: {
    label: 'Administrativo',
    defaultArea: 'Gerencia Operativa',
    icon: Briefcase,
    badgeClass: 'bg-[#C5A059]/25 text-[#6e541e] border-[#C5A059]/50',
  },
  contador: {
    label: 'Contador',
    defaultArea: 'Finanzas & Tributación',
    icon: Calculator,
    badgeClass: 'bg-[#183D34]/15 text-[#183D34] border-[#183D34]/30',
  },
};

export function LoginView() {
  const { login, registerUser } = useRestaurant();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('cliente');
  const [area, setArea] = useState('');
  const [email, setEmail] = useState('elena@savora.app');
  const [password, setPassword] = useState('Savora2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [demoUsers, setDemoUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('todos');

  useEffect(() => {
    let active = true;
    apiRequest('/api/auth/users', { token: '' })
      .then((data) => {
        if (active && Array.isArray(data.users)) {
          setDemoUsers(data.users);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError(
        'Ingresa un correo válido con estructura nombre@dominio.com (admite Gmail, Hotmail o corporativos .co, .com, .org, etc.).'
      );
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Ingresa tu nombre completo.');
        return;
      }
      if (password.trim().length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
    } else if (!password) {
      setError('Ingresa tu contraseña.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(cleanEmail, password);
      } else {
        await registerUser({
          fullName: fullName.trim(),
          email: cleanEmail,
          password,
          role,
          area,
        });
      }
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = async (u) => {
    setMode('login');
    setEmail(u.email);
    setPassword('Savora2026!');
    setError('');
    setSubmitting(true);
    try {
      await login(u.email, 'Savora2026!');
    } catch {
      setPassword('');
      setError(`Ingresa la contraseña de ${u.email} para iniciar sesión.`);
    } finally {
      setSubmitting(false);
    }
  };

  const visibleUsers =
    roleFilter === 'todos' ? demoUsers : demoUsers.filter((u) => u.role === roleFilter);

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141917] flex flex-col justify-between">
      {/* Top Bar */}
      <header className="bg-[#0F2A24] text-[#F6F4EF] border-b border-[#C5A059]/25 px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#183D34] border border-[#C5A059]/50 flex items-center justify-center font-display text-xl font-bold text-[#C5A059]">
              S
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-wide leading-none">
                SAVORA <span className="text-[#C5A059] font-normal italic">Suite</span>
              </h1>
              <p className="text-[10px] tracking-[0.15em] uppercase text-[#F6F4EF]/65 mt-0.5">
                Acceso por Usuario & Control de Roles
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-md bg-[#183D34] border border-[#C5A059]/30 text-[#C5A059] font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Neon DB + Vercel Ready
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-8 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Login / Register Form */}
          <div className="lg:col-span-5 bg-white rounded-lg border border-[#E5E0D5] shadow-sm overflow-hidden">
            <div className="bg-[#0F2A24] text-[#F6F4EF] p-6 space-y-2 border-b border-[#183D34]">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5A059]">
                Portal de Autenticación
              </p>
              <h2 className="font-display text-3xl font-semibold">
                {mode === 'login' ? 'Iniciar Sesión' : 'Registro de Usuario'}
              </h2>
              <p className="text-xs text-[#F6F4EF]/75">
                {mode === 'login'
                  ? 'Ingresa con tu cuenta de Cliente, Mesero, Cocina, Administrativo o Contador.'
                  : 'Crea una cuenta seleccionando cualquier rol del sistema (modo muestra).'}
              </p>
            </div>

            <div className="p-6 space-y-5">
              {/* Mode Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md bg-[#F6F4EF]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#0F2A24] text-[#F6F4EF]'
                      : 'text-[#5C6662] hover:text-[#141917]'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Ingresar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setEmail('');
                    setPassword('');
                    setError('');
                  }}
                  className={`py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[#0F2A24] text-[#F6F4EF]'
                      : 'text-[#5C6662] hover:text-[#141917]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Registrar Usuario
                </button>
              </div>

              {error && (
                <div className="p-3 rounded-md bg-[#8B2635]/10 border border-[#8B2635]/30 text-xs text-[#8B2635] font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <>
                    <div>
                      <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                        Nombre Completo
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#5C6662] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Ej. Andrea Castillo"
                          className="w-full pl-9 pr-3 py-2.5 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[11px] font-semibold text-[#5C6662]">
                          Rol en el Sistema
                        </label>
                        <span className="text-[10px] text-[#6e541e] bg-[#C5A059]/20 px-2 py-0.5 rounded-sm font-semibold">
                          Habilitado para muestra
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {Object.entries(ROLE_META).map(([roleKey, meta]) => {
                          const Icon = meta.icon;
                          const selected = role === roleKey;
                          return (
                            <button
                              key={roleKey}
                              type="button"
                              onClick={() => setRole(roleKey)}
                              className={`px-2.5 py-2 rounded-md border text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                                selected
                                  ? 'bg-[#0F2A24] text-[#F6F4EF] border-[#0F2A24]'
                                  : 'bg-[#F6F4EF] text-[#5C6662] border-[#E5E0D5] hover:border-[#0F2A24]/50 hover:text-[#141917]'
                              }`}
                            >
                              <Icon className={`w-3.5 h-3.5 shrink-0 ${selected ? 'text-[#C5A059]' : ''}`} />
                              <span className="truncate">{meta.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                        Área / Zona <span className="font-normal text-[#5C6662]/75">(opcional)</span>
                      </label>
                      <input
                        type="text"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder={ROLE_META[role]?.defaultArea || 'Área asignada'}
                        className="w-full px-3 py-2.5 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                    Correo Electrónico
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#5C6662] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nombre@gmail.com / nombre@empresa.co"
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
                    />
                  </div>
                  {mode === 'register' && (
                    <p className="text-[10px] text-[#5C6662] mt-1">
                      Admite Gmail, Hotmail o correo corporativo (ej. <span className="font-mono">.com</span>, <span className="font-mono">.co</span>, <span className="font-mono">.org</span>).
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#5C6662] block mb-1">
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#5C6662] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={mode === 'register' ? 6 : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-9 py-2.5 text-xs rounded-md bg-[#F6F4EF] border border-[#E5E0D5] focus:outline-none focus:border-[#0F2A24]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C6662] hover:text-[#0F2A24] cursor-pointer"
                      title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {mode === 'register' && (
                    <p className="text-[10px] text-[#5C6662] mt-1">
                      Mínimo 6 caracteres. Se protege con hash bcrypt antes de guardarse.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-md bg-[#0F2A24] text-[#F6F4EF] font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#183D34] disabled:opacity-50 transition cursor-pointer"
                >
                  {submitting
                    ? 'Verificando acceso...'
                    : mode === 'login'
                    ? 'Entrar a Savora'
                    : 'Registrarme y Entrar'}
                  <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                </button>
              </form>

              <p className="text-[11px] text-[#5C6662] text-center pt-1 border-t border-[#F0ECE3]">
                Contraseña estándar para cuentas demo: <code className="font-mono font-bold text-[#0F2A24]">Savora2026!</code>
              </p>
            </div>
          </div>

          {/* Right: Directory of All Users by Role */}
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#E5E0D5] shadow-sm p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0ECE3] pb-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#0F2A24]">
                  Usuarios Registrados del Sistema
                </h3>
                <p className="text-xs text-[#5C6662]">
                  Haz clic en cualquier usuario para iniciar sesión directamente en su módulo.
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {['todos', 'cliente', 'mesero', 'cocina', 'admin', 'contador'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize transition cursor-pointer ${
                      roleFilter === r
                        ? 'bg-[#0F2A24] text-[#F6F4EF]'
                        : 'bg-[#F6F4EF] text-[#5C6662] hover:text-[#141917]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleUsers.map((u) => {
                const meta = ROLE_META[u.role] || ROLE_META.cliente;
                const Icon = meta.icon;
                return (
                  <button
                    key={u.id}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleQuickLogin(u)}
                    className="p-3.5 rounded-lg border border-[#E5E0D5] bg-[#F6F4EF]/50 hover:bg-[#F6F4EF] hover:border-[#0F2A24] text-left transition flex items-center justify-between gap-3 group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#0F2A24] text-[#C5A059] font-bold text-xs flex items-center justify-center shrink-0">
                        {u.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-[#141917] truncate">{u.fullName}</p>
                        <p className="text-[11px] text-[#5C6662] truncate">{u.email}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-sm border ${meta.badgeClass}`}
                          >
                            <Icon className="w-3 h-3" />
                            {meta.label}
                          </span>
                          <span className="text-[10px] text-[#5C6662] truncate">{u.area}</span>
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#5C6662] group-hover:text-[#0F2A24] group-hover:translate-x-0.5 transition shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 px-6 text-center text-[11px] text-[#5C6662] border-t border-[#E5E0D5] bg-white/60">
        Savora Bistró & Cava · Suite de Gestión Gastronómica · Frontend + Backend + Neon PostgreSQL
      </footer>
    </div>
  );
}
