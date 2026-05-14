// ─── Auth ────────────────────────────────────────────────────────────────────

export type UserRole = 'superadmin' | 'admin' | 'diretor' | 'aluno' | 'user';

export interface AdminUnit {
  id: string;
  name?: string;
  nome?: string;
}

export interface AuthUser {
  id: string;
  token: string;
  role: UserRole;
  nome: string | null;
  email: string | null;
  unit_id: string | null;
  adminUnitIds: string[];
  adminUnits: AdminUnit[];
}

export interface AuthContextValue {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (userData: AuthUser) => void;
  logout: () => void;
  loading: boolean;
}

// ─── SignUp ──────────────────────────────────────────────────────────────────

export interface SignUpData {
  name: string;
  email: string;
  identifier: string;
  password: string;
  confirmPassword: string;
  main_unit_id: string;
}

// ─── Theme ───────────────────────────────────────────────────────────────────

export interface ThemeContextValue {
  isDark: boolean;
  toggleTheme: () => void;
}

// ─── MenuItem ────────────────────────────────────────────────────────────────

export interface MenuItem {
  label: string;
  path: string;
  icon: string;
  badge?: number;
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface MainUnit {
  id: string;
  name?: string;
  nome?: string;
}

export interface AdminMembership {
  id: string;
  unit_id: string;
  unit: MainUnit;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  identifier: string;
  birthdate?: string;
  status: 'ATIVO' | 'INATIVO';
  main_unit?: MainUnit;
  user_memberships?: AdminMembership[];
}

export interface AdminFormData {
  name: string;
  email: string;
  identifier: string;
  password: string;
  birthdate: string;
}

export interface AdminCreateFormData extends AdminFormData {
  main_unit_id: string;
}

// ─── Unit ────────────────────────────────────────────────────────────────────

export interface UnitAdmin {
  id: string;
  name: string;
  email: string;
}

export interface Unit {
  id: string;
  nome: string;
  endereco: string;
  cnpj: string;
  status: 'ATIVO' | 'INATIVO';
  name?: string;
  admins?: UnitAdmin[];
}

export interface UnitFormData {
  nome: string;
  endereco: string;
  cnpj: string;
  admin_ids?: string[];
}

// ─── User ────────────────────────────────────────────────────────────────────

export type ApiUserRole = 'SUPERADMIN' | 'ADMIN' | 'EMPLOYEE' | 'STUDENT' | 'TEMPORARY' | 'USER';
export type UserStatus = 'ATIVO' | 'INATIVO';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  identifier: string;
  role: ApiUserRole;
  status: UserStatus;
  birthdate?: string;
  createdAt?: string;
  main_unit_id?: string;
}

export interface UserFormData {
  name: string;
  email: string;
  identifier: string;
  role: ApiUserRole;
  status: UserStatus;
  birthdate: string;
  password: string;
  main_unit_id: string;
}

// ─── Sala ────────────────────────────────────────────────────────────────────

export type SalaStatus = 'ATIVO' | 'INATIVO' | 'MANUTENCAO';

export interface Sala {
  id: string;
  name: string;
  capacity: number;
  status: SalaStatus;
  approval_needed: boolean;
  maintenance_time: number;
}

export interface SalaFormData {
  name: string;
  capacity: string | number;
  approval_needed: boolean;
  maintenance_time: string | number;
  deviceMode: 'existente' | 'gerar';
  deviceSelected: string;
  dias: string[];
  horarios: Record<string, { open: string; close: string }>;
}

export interface SalaSchedulePayload {
  week_day: string;
  open_at: string;
  close_at: string;
}

export interface SalaPayload {
  name: string;
  capacity: number;
  approval_needed: boolean;
  maintenance_time: number;
  unit_id?: string | null;
  status?: string;
  schedule?: SalaSchedulePayload[];
}

// ─── Device ──────────────────────────────────────────────────────────────────

export interface Device {
  id: number;
  deviceId: string;
  modelo: string;
  fabricante: string;
  sala: string;
  status: 'Online' | 'Offline';
  lastSeen: string;
  firmware: string;
  sinal: string;
  sinalPorcentagem: number;
  dataHora: string;
}

// ─── Reserva ─────────────────────────────────────────────────────────────────

export interface Reserva {
  id: number;
  nomeUsuario: string;
  emailUsuario: string;
  avatarUrl: string;
  status: string;
  temConflito: boolean;
  sala: string;
  unidade: string;
  data: string;
  horario: string;
  finalidade: string;
}

// ─── Log ─────────────────────────────────────────────────────────────────────

export interface LogEntry {
  id: number;
  time: string;
  user: string;
  cpf: string;
  device: string;
  room: string;
  method: 'PIN' | 'Facial';
  result: string;
  desc: string;
  status: 'success' | 'error';
}

// ─── Pagination meta ─────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  total: number;
  totalPages: number;
}

export interface AdminPaginationMeta {
  offset: number;
  total: number;
}