import React, { useState } from 'react';
import { AppUser, UserRole } from '../types';
import { Users, UserPlus, ShieldCheck, UserCheck, Trash2, KeyRound, Check, X, Sparkles, Lock } from 'lucide-react';
import { formatDate } from '../utils/formatters';

interface UserManagerViewProps {
  users: AppUser[];
  onAddUser: (user: Omit<AppUser, 'id' | 'createdAt'>) => void;
  onUpdateUserPassword: (userId: string, newPass: string) => void;
  onDeleteUser: (userId: string) => void;
  currentUser: AppUser;
}

export const UserManagerView: React.FC<UserManagerViewProps> = ({
  users,
  onAddUser,
  onUpdateUserPassword,
  onDeleteUser,
  currentUser,
}) => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('personal');

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !password.trim()) {
      alert('Por favor completa todos los campos.');
      return;
    }

    if (users.some((u) => u.username.toLowerCase() === username.trim().toLowerCase())) {
      alert(`El nombre de usuario "${username}" ya está registrado.`);
      return;
    }

    onAddUser({
      name: name.trim(),
      username: username.trim(),
      password: password.trim(),
      role,
    });

    setName('');
    setUsername('');
    setPassword('');
    setRole('personal');
  };

  const handleSavePassword = (userId: string) => {
    if (!newPasswordInput.trim()) return;
    onUpdateUserPassword(userId, newPasswordInput.trim());
    setEditingUserId(null);
    setNewPasswordInput('');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            Panel de Administración
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-400" />
            Gestión de Acceso y Usuarios
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Crea y administra los usuarios y contraseñas para el personal del negocio Ensueños.
          </p>
        </div>
      </div>

      {/* Add User Form */}
      <form onSubmit={handleCreateUser} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <UserPlus className="w-4 h-4 text-indigo-400" />
          Crear Nuevo Acceso de Usuario
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre Completo *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. María Vendedora"
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre de Usuario *</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej. maria_vanguardia"
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Contraseña de Acceso *</label>
            <input
              type="text"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Tipo de Permisos / Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="personal">Personal (Búsqueda, Escáner y Registro de Ventas)</option>
              <option value="admin">Administrador (Control Total del Sistema)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>Crear Credencial de Usuario</span>
          </button>
        </div>
      </form>

      {/* Users List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Usuarios Registrados en el Sistema ({users.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {users.map((u) => {
            const isAdmin = u.role === 'admin';
            const isMainAdmin = u.username === 'ensueño1801';
            const isSelf = u.id === currentUser.id;

            return (
              <div
                key={u.id}
                className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-start justify-between gap-3 relative overflow-hidden"
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white truncate">{u.name}</span>
                    {isAdmin ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1 shrink-0">
                        <ShieldCheck className="w-3 h-3 text-indigo-400" />
                        Admin
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1 shrink-0">
                        <UserCheck className="w-3 h-3 text-emerald-400" />
                        Personal
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 font-mono">
                    Usuario: <strong className="text-indigo-300">{u.username}</strong>
                  </p>

                  {/* Password section */}
                  {editingUserId === u.id ? (
                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="Nueva contraseña"
                        className="bg-slate-900 border border-indigo-500 text-white text-xs px-2.5 py-1 rounded-lg font-mono outline-none w-36"
                      />
                      <button
                        onClick={() => handleSavePassword(u.id)}
                        className="p-1.5 bg-emerald-500/20 text-emerald-300 rounded-lg hover:bg-emerald-500/30"
                        title="Guardar contraseña"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingUserId(null)}
                        className="p-1.5 bg-slate-800 text-slate-400 rounded-lg"
                        title="Cancelar"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-0.5">
                      <span>Pass: <code className="text-slate-300 font-mono">{u.password}</code></span>
                      <button
                        onClick={() => {
                          setEditingUserId(u.id);
                          setNewPasswordInput(u.password);
                        }}
                        className="text-indigo-400 hover:underline flex items-center gap-1 ml-1"
                      >
                        <KeyRound className="w-3 h-3" />
                        Cambiar
                      </button>
                    </div>
                  )}
                </div>

                {/* Actions */}
                {!isMainAdmin && !isSelf && (
                  <button
                    onClick={() => {
                      if (confirm(`¿Eliminar al usuario "${u.name}" (${u.username})?`)) {
                        onDeleteUser(u.id);
                      }
                    }}
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors shrink-0"
                    title="Eliminar acceso de usuario"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
