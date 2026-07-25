import { AppUser } from '../types';

export const INITIAL_USERS: AppUser[] = [
  {
    id: 'usr-admin-1',
    username: 'ensueño1801',
    password: 'ensueño1801',
    name: 'Administrador Principal',
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr-staff-1',
    username: 'vendedor1',
    password: 'vendedor123',
    name: 'Personal Vendedor',
    role: 'personal',
    createdAt: new Date().toISOString(),
  },
];
