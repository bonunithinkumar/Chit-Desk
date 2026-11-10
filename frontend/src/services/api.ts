import axios from 'axios';
import {
  Member,
  MemberCreate,
  MemberUpdate,
  Chit,
  ChitCreate,
  ChitUpdate,
  BulkMonthlyAmountCreate,
  MonthlyAmountRecord,
  MemberSummary,
  DashboardSummary,
  GeneratedMessage
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Members API ---
export const getMembers = async (): Promise<Member[]> => {
  const res = await api.get('/members');
  return res.data;
};

export const getMember = async (id: number): Promise<Member> => {
  const res = await api.get(`/members/${id}`);
  return res.data;
};

export const createMember = async (data: MemberCreate): Promise<Member> => {
  const res = await api.post('/members', data);
  return res.data;
};

export const updateMember = async (id: number, data: MemberUpdate): Promise<Member> => {
  const res = await api.put(`/members/${id}`, data);
  return res.data;
};

export const deleteMember = async (id: number): Promise<void> => {
  await api.delete(`/members/${id}`);
};

// --- Chits API ---
export const getChits = async (activeOnly: boolean = false): Promise<Chit[]> => {
  const res = await api.get('/chits', { params: { active_only: activeOnly } });
  return res.data;
};

export const getChit = async (id: number): Promise<Chit> => {
  const res = await api.get(`/chits/${id}`);
  return res.data;
};

export const createChit = async (data: ChitCreate): Promise<Chit> => {
  const res = await api.post('/chits', data);
  return res.data;
};

export const updateChit = async (id: number, data: ChitUpdate): Promise<Chit> => {
  const res = await api.put(`/chits/${id}`, data);
  return res.data;
};

export const assignChitMembers = async (id: number, memberIds: number[]): Promise<Chit> => {
  const res = await api.put(`/chits/${id}/assign-members`, { member_ids: memberIds });
  return res.data;
};

export const toggleChitActive = async (id: number, active: boolean): Promise<Chit> => {
  const res = await api.patch(`/chits/${id}/toggle-active`, null, { params: { active } });
  return res.data;
};

export const deleteChit = async (id: number): Promise<void> => {
  await api.delete(`/chits/${id}`);
};

export const deactivateChit = deleteChit;

// --- Monthly Amounts API ---
export const saveMonthlyAmounts = async (data: BulkMonthlyAmountCreate): Promise<MonthlyAmountRecord[]> => {
  const res = await api.post('/monthly-amounts', data);
  return res.data;
};

export const getMonthlyAmounts = async (month: string): Promise<MonthlyAmountRecord[]> => {
  const res = await api.get(`/monthly-amounts/${encodeURIComponent(month)}`);
  return res.data;
};

// --- Calculations & Dashboard API ---
export const getDashboardSummary = async (month: string = "July 2026"): Promise<DashboardSummary> => {
  const res = await api.get('/summary/dashboard', { params: { month } });
  return res.data;
};

export const getMonthlySummary = async (month: string): Promise<MemberSummary[]> => {
  const res = await api.get(`/summary/${encodeURIComponent(month)}`);
  return res.data;
};

// --- Messages API ---
export const getMonthlyMessages = async (month: string): Promise<GeneratedMessage[]> => {
  const res = await api.get(`/messages/${encodeURIComponent(month)}`);
  return res.data;
};

export default api;
