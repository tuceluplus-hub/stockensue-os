import React, { useState } from 'react';
import { AppUser } from '../types';
import { ShieldCheck, UserCheck, User, KeyRound, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { EnsuenosLogo } from './EnsuenosLogo';

interface LoginModalProps {
  isOpen: boolean;
  users: AppUser[];
  onLogin: (user: AppUser) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, users, onLogin }) => {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUser = usernameInput.trim();
    const cleanPass = passwordInput.trim();

    if (!cleanUser || !cleanPass) {
      setErrorMsg('Por favor, ingresa el usuario y la contraseña.');
      return;
    }

    const matchedUser = users.find(
      (u) => u.username.toLowerCase() === cleanUser.toLowerCase() && u.password === cleanPass
    );

    if (matchedUser) {
      onLogin(matchedUser);
    } else {
      setErrorMsg('Usuario o contraseña incorrectos. Verifica las credenciales.');
    }
  };

  const handleQuickFillAdmin = () => {
    setUsernameInput('ensueño1801');
    setPasswordInput('ensueño1801');
    setErrorMsg('');
  };

  const handleQuickFillStaff = () => {
    const staffUser = users.find((u) => u.role === 'personal') || users[1];
    if (staffUser) {
      setUsernameInput(staffUser.username);
      setPasswordInput(staffUser.password);
    } else {
      setUsernameInput('vendedor1');
      setPasswordInput('vendedor123');
    }
    setErrorMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Decorative blur glows */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <EnsuenosLogo size="xl" showText={false} />
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-pink-400">Juguetería & Regalería</span>
            <h2 className="text-2xl font-black tracking-tight text-white mt-0.5">
              Acceso <span className="bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 bg-clip-text text-transparent">ENSUEÑOS</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Inicia sesión con tu usuario vendedor o administrador
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-300 text-xs flex items-center gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-pink-400" />
              Usuario
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Ej. ensueño1801 o vendedor1"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500 outline-none transition-all placeholder-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
              Contraseña
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-pink-500 outline-none transition-all placeholder-slate-600 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-600 hover:from-pink-500 hover:to-cyan-500 text-white font-black rounded-2xl text-sm flex items-center justify-center gap-2 shadow-xl shadow-pink-600/30 transition-all active:scale-95"
          >
            <span>Ingresar al Sistema</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Access Helper Buttons for Demo */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <p className="text-[11px] font-bold text-slate-500 text-center">Acceso rápido de prueba:</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleQuickFillAdmin}
              className="p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 rounded-xl text-left transition-colors text-xs"
            >
              <div className="flex items-center gap-1 text-pink-400 font-bold text-[11px]">
                <ShieldCheck className="w-3 h-3" />
                ADMINISTRADOR
              </div>
              <div className="text-slate-300 font-mono text-[11px] truncate">ensueño1801</div>
            </button>

            <button
              type="button"
              onClick={handleQuickFillStaff}
              className="p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 rounded-xl text-left transition-colors text-xs"
            >
              <div className="flex items-center gap-1 text-emerald-400 font-bold text-[11px]">
                <UserCheck className="w-3 h-3" />
                VENDEDOR
              </div>
              <div className="text-slate-300 font-mono text-[11px] truncate">vendedor1</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

