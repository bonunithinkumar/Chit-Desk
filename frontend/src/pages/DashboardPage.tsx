import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getDashboardSummary } from '../services/api';
import { Users, Layers, Calendar, MessageSquare, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedMonth] = useState('July 2026');

  const { data: summary, isLoading, isError } = useQuery({
    queryKey: ['dashboardSummary', selectedMonth],
    queryFn: () => getDashboardSummary(selectedMonth),
  });

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="card-sharp p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-l-4 border-l-zinc-900">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">July 2026 Operational Overview</h2>
          <p className="text-sm text-zinc-500 mt-1">
            Calculations and WhatsApp messages ready for active members across all chit groups.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/monthly-entry')}
            className="btn-black"
          >
            Go to Monthly Entry
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Members */}
        <div className="card-sharp p-5 space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Members</span>
            <Users className="w-4 h-4 text-zinc-700" />
          </div>
          <div className="text-3xl font-extrabold text-zinc-900 tracking-tight">
            {isLoading ? '...' : summary?.total_members ?? 0}
          </div>
          <p className="text-xs text-zinc-400 font-medium">Registered organizers list</p>
        </div>

        {/* Active Chits */}
        <div className="card-sharp p-5 space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Chits</span>
            <Layers className="w-4 h-4 text-zinc-700" />
          </div>
          <div className="text-3xl font-extrabold text-zinc-900 tracking-tight">
            {isLoading ? '...' : summary?.active_chits ?? 0}
          </div>
          <p className="text-xs text-zinc-400 font-medium">Currently active chit groups</p>
        </div>

        {/* Current Month */}
        <div className="card-sharp p-5 space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Current Month</span>
            <Calendar className="w-4 h-4 text-zinc-700" />
          </div>
          <div className="text-xl font-bold text-zinc-900 tracking-tight">
            {isLoading ? '...' : summary?.current_month ?? selectedMonth}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium">
            {summary?.has_entered_amounts ? (
              <span className="text-emerald-700 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Amounts Saved
              </span>
            ) : (
              <span className="text-amber-700 flex items-center gap-1 font-semibold">
                <AlertCircle className="w-3.5 h-3.5" /> Pending Input
              </span>
            )}
          </div>
        </div>

        {/* Messages Ready */}
        <div className="card-sharp p-5 space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Messages Ready</span>
            <MessageSquare className="w-4 h-4 text-zinc-700" />
          </div>
          <div className="text-3xl font-extrabold text-zinc-900 tracking-tight">
            {isLoading ? '...' : summary?.messages_ready ?? 0}
          </div>
          <p className="text-xs text-zinc-400 font-medium">Personalized wa.me links</p>
        </div>
      </div>

      {/* Operational Quick Actions Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-sharp p-6 space-y-4">
          <h3 className="text-base font-semibold text-zinc-900">Quick Operations</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/members')}
              className="p-3 bg-zinc-50 border border-zinc-200 rounded-md text-left hover:bg-zinc-100 transition-colors"
            >
              <div className="font-semibold text-sm text-zinc-900">Manage Members</div>
              <div className="text-xs text-zinc-500 mt-0.5">Add or edit contacts</div>
            </button>
            <button
              onClick={() => navigate('/chits')}
              className="p-3 bg-zinc-50 border border-zinc-200 rounded-md text-left hover:bg-zinc-100 transition-colors"
            >
              <div className="font-semibold text-sm text-zinc-900">Chit Groups</div>
              <div className="text-xs text-zinc-500 mt-0.5">Assign member groups</div>
            </button>
            <button
              onClick={() => navigate('/monthly-entry')}
              className="p-3 bg-zinc-50 border border-zinc-200 rounded-md text-left hover:bg-zinc-100 transition-colors"
            >
              <div className="font-semibold text-sm text-zinc-900">Enter Amounts</div>
              <div className="text-xs text-zinc-500 mt-0.5">July 2026 monthly values</div>
            </button>
            <button
              onClick={() => navigate('/messages')}
              className="p-3 bg-zinc-50 border border-zinc-200 rounded-md text-left hover:bg-zinc-100 transition-colors"
            >
              <div className="font-semibold text-sm text-zinc-900">View Messages</div>
              <div className="text-xs text-zinc-500 mt-0.5">Generate WhatsApp links</div>
            </button>
          </div>
        </div>

        {/* Workflow Checklist */}
        <div className="card-sharp p-6 space-y-4">
          <h3 className="text-base font-semibold text-zinc-900">Monthly Execution Steps</h3>
          <ol className="space-y-3 text-sm text-zinc-600 font-medium">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded bg-zinc-900 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
              <span>Ensure all members and their active chit group memberships are up to date.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded bg-zinc-900 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
              <span>Navigate to <strong>Monthly Entry</strong> and input the single monthly amount per chit group.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded bg-zinc-900 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
              <span>Go to <strong>Messages</strong> to review automatically calculated member totals and launch WhatsApp chats.</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};
