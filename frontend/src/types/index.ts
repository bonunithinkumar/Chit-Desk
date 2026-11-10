export interface Member {
  id: number;
  name: str;
  phone: str;
  chit_count: number;
  chit_ids: number[];
}

export type str = string;

export interface MemberCreate {
  name: string;
  phone: string;
}

export interface MemberUpdate {
  name?: string;
  phone?: string;
}

export interface MemberShareItem {
  member_id: number;
  share_count: number;
}

export interface Chit {
  id: number;
  name: string;
  active: boolean;
  member_count: number;
  member_shares: MemberShareItem[];
  members?: Member[];
}

export interface ChitCreate {
  name: string;
  active: boolean;
  member_shares: MemberShareItem[];
}

export interface ChitUpdate {
  name?: string;
  active?: boolean;
  member_shares?: MemberShareItem[];
}

export interface MonthlyAmountItem {
  chit_id: number;
  amount: number;
}

export interface BulkMonthlyAmountCreate {
  month: string;
  amounts: MonthlyAmountItem[];
}

export interface MonthlyAmountRecord {
  id: number;
  month: string;
  chit_id: number;
  amount: number;
  chit_name?: string;
}

export interface ChitBreakdownItem {
  chit_id: number;
  chit_name: string;
  amount: number;
  share_count: number;
}

export interface MemberSummary {
  member_id: number;
  member_name: string;
  phone: string;
  chits: ChitBreakdownItem[];
  total_amount: number;
}

export interface DashboardSummary {
  total_members: number;
  active_chits: number;
  current_month: string;
  messages_ready: number;
  has_entered_amounts: boolean;
}

export interface GeneratedMessage {
  member_id: number;
  member_name: string;
  phone: string;
  normalized_phone: string;
  message_text: string;
  whatsapp_link: string;
  total_amount: number;
  chits_breakdown: ChitBreakdownItem[];
}
