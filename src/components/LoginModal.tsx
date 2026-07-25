import React, { useState } from 'react';
import { AppUser } from '../types';
import { Store, ShieldCheck, UserCheck, Lock, User, KeyRound, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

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
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        {/* Decorative blur circle */}
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Store className="w-7 h-7" />
          </div>
          <div className="pt-2">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-400">Ensueños</span>
            <h2 className="text-2xl font-black text-white tracking-tight">
              stock<span className="text-indigo-400">ENSUEÑOS</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Inicia sesión para acceder al sistema de inventario y ventas
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-300 text-xs flex items-center gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-400" />
              Usuario
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Ej. ensueño1801 o vendedor1"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
              Contraseña
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-600 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/25 transition-all active:scale-95"
          >
            <span>Ingresar al Sistema</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Access Helper Buttons for Demo */}
        <div className="pt-2 border-t border-slate-800 space-y-2">
          <p className="text-[11px] font-medium text-slate-500 text-center">Acceso rápido de prueba:</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleQuickFillAdmin}
              className="p-2.5 bg-slate-950 hover:bg-slate-800/80 border border-slate-800 rounded-xl text-left transition-colors text-xs"
            >
              <div className="flex items-center gap-1 text-indigo-400 font-bold text-[11px]">
                <ShieldCheck className="w-3 h-3" />
                ADMIN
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
                PERSONAL
              </div>
              <div className="text-slate-300 font-mono text-[11px] truncate">vendedor1</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
