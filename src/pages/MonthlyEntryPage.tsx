import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getChits, saveMonthlyAmounts, getMonthlyAmounts } from '../services/api';
import { CalendarCheck, Save, MessageSquareText, Layers, CheckCircle2, AlertCircle } from 'lucide-react';

export const MonthlyEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Selected Month State
  const [selectedMonth, setSelectedMonth] = useState('July 2026');

  // Input amounts state: mapping chit_id -> amount (number or string for inputs)
  const [amountsMap, setAmountsMap] = useState<Record<number, string>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch active chit groups
  const { data: activeChits = [], isLoading: isLoadingChits } = useQuery({
    queryKey: ['activeChits'],
    queryFn: () => getChits(true), // active_only = true
  });

  // Fetch saved monthly amounts for selected month
  const { data: existingAmounts = [], isLoading: isLoadingAmounts } = useQuery({
    queryKey: ['monthlyAmounts', selectedMonth],
    queryFn: () => getMonthlyAmounts(selectedMonth),
  });

  // Populate input fields whenever existing amounts or active chits change
  useEffect(() => {
    const map: Record<number, string> = {};
    activeChits.forEach((c) => {
      map[c.id] = '';
    });
    existingAmounts.forEach((ea) => {
      map[ea.chit_id] = ea.amount.toString();
    });
    setAmountsMap(map);
  }, [activeChits, existingAmounts]);

  // Mutation to save monthly amounts
  const saveMutation = useMutation({
    mutationFn: saveMonthlyAmounts,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monthlyAmounts', selectedMonth] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['monthlySummary', selectedMonth] });
      queryClient.invalidateQueries({ queryKey: ['monthlyMessages', selectedMonth] });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    },
  });

  const handleAmountChange = (chitId: number, val: string) => {
    // Only allow whole positive numbers (integers)
    const cleaned = val.replace(/\D/g, '');
    setAmountsMap((prev) => ({ ...prev, [chitId]: cleaned }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      month: selectedMonth.trim(),
      amounts: activeChits.map((c) => ({
        chit_id: c.id,
        amount: amountsMap[c.id] ? parseInt(amountsMap[c.id], 10) : 0,
      })),
    };

    saveMutation.mutate(payload);
  };

  const handleGenerateMessagesClick = () => {
    navigate(`/messages?month=${encodeURIComponent(selectedMonth)}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Month Selector */}
      <div className="card-sharp p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Monthly Chit Amounts Entry</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Enter one monthly contribution amount per active chit group. Amounts are stored as exact rupee integers.
          </p>
        </div>

        {/* Month Selection Control */}
        <div className="flex items-center gap-3 bg-zinc-50 p-2 rounded-lg border border-zinc-200">
          <label className="text-xs font-semibold text-zinc-700 flex items-center gap-1.5 px-2">
            <CalendarCheck className="w-4 h-4 text-zinc-900" />
            Selected Month:
          </label>
          <input
            type="text"
            className="input-sharp py-1 px-3 text-sm font-semibold w-40 text-center"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            placeholder="e.g. July 2026"
          />
        </div>
      </div>

      {/* Main Form Card */}
      <form onSubmit={handleSave} className="card-sharp overflow-hidden">
        <div className="px-6 py-4 bg-zinc-50/50 border-b border-zinc-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-zinc-700" />
            Active Chit Groups ({activeChits.length})
          </h3>
          {saveSuccess && (
            <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-md flex items-center gap-1.5 animate-fade-in">
              <CheckCircle2 className="w-3.5 h-3.5" /> Monthly amounts saved successfully!
            </span>
          )}
        </div>

        <div className="p-6 space-y-4 divide-y divide-zinc-100">
          {isLoadingChits || isLoadingAmounts ? (
            <div className="p-8 text-center text-sm text-zinc-500 font-medium">
              Loading active chit groups...
            </div>
          ) : activeChits.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500 font-medium">
              No active chit groups found. Please create or activate chit groups on the Chit Groups page first.
            </div>
          ) : (
            activeChits.map((chit) => (
              <div
                key={chit.id}
                className="pt-4 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-base text-zinc-900">{chit.name}</div>
                  <div className="text-xs text-zinc-500 font-medium">
                    {chit.member_count} {chit.member_count === 1 ? 'assigned member' : 'assigned members'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-zinc-700">₹</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter amount (e.g. 4200)"
                    className="input-sharp w-48 font-mono text-base font-semibold text-right"
                    value={amountsMap[chit.id] ?? ''}
                    onChange={(e) => handleAmountChange(chit.id, e.target.value)}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Form Actions Footer */}
        {activeChits.length > 0 && (
          <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-zinc-500 font-medium flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-zinc-400" />
              Members without any chit amount for this month will be automatically excluded from calculations and messages.
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="btn-black"
              >
                <Save className="w-4 h-4" />
                {saveMutation.isPending ? 'Saving...' : 'Save Monthly Amounts'}
              </button>

              <button
                type="button"
                onClick={handleGenerateMessagesClick}
                className="btn-outline"
              >
                <MessageSquareText className="w-4 h-4" />
                Generate Messages
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
