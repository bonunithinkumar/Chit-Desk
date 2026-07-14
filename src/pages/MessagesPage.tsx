import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getMonthlyMessages } from '../services/api';
import { GeneratedMessage } from '../types';
import { Modal } from '../components/Modal';
import { MessageSquare, ExternalLink, Calendar, Phone, Copy, Check } from 'lucide-react';

export const MessagesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMonth = searchParams.get('month') || 'July 2026';

  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [activeMessage, setActiveMessage] = useState<GeneratedMessage | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (searchParams.get('month')) {
      setSelectedMonth(searchParams.get('month')!);
    }
  }, [searchParams]);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['monthlyMessages', selectedMonth],
    queryFn: () => getMonthlyMessages(selectedMonth),
  });

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header & Month Selector */}
      <div className="card-sharp p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Generated Payment Messages</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Personalized payment details auto-calculated for members with active chit amounts in {selectedMonth}.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-zinc-50 p-2 rounded-lg border border-zinc-200">
          <label className="text-xs font-semibold text-zinc-700 flex items-center gap-1.5 px-2">
            <Calendar className="w-4 h-4 text-zinc-900" />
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

      {/* Messages Table */}
      <div className="card-sharp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header">Member Name</th>
                <th className="table-header">Phone Number</th>
                <th className="table-header text-right">Total Amount</th>
                <th className="table-header text-center">View Message</th>
                <th className="table-header text-right">Open WhatsApp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-zinc-500 font-medium">
                    Calculating payment totals & generating messages...
                  </td>
                </tr>
              ) : messages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-zinc-500 font-medium">
                    No payment messages ready for {selectedMonth}. Make sure you have entered chit amounts for this month on the <strong>Monthly Entry</strong> page.
                  </td>
                </tr>
              ) : (
                messages.map((msg) => (
                  <tr key={msg.member_id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="table-cell">
                      <div className="font-semibold text-zinc-900">{msg.member_name}</div>
                      <div className="text-[11px] text-zinc-400 font-normal">
                        {msg.chits_breakdown.length} {msg.chits_breakdown.length === 1 ? 'chit group' : 'chit groups'}
                      </div>
                    </td>
                    <td className="table-cell font-mono text-zinc-600">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-zinc-400" />
                        {msg.phone}
                      </div>
                    </td>
                    <td className="table-cell text-right font-mono font-bold text-base text-zinc-900">
                      ₹{msg.total_amount}
                    </td>
                    <td className="table-cell text-center">
                      <button
                        onClick={() => setActiveMessage(msg)}
                        className="btn-outline text-xs px-3 py-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        View Message
                      </button>
                    </td>
                    <td className="table-cell text-right">
                      <a
                        href={msg.whatsapp_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-black text-xs px-3 py-1.5 inline-flex"
                      >
                        Open WhatsApp
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Message Preview Modal */}
      <Modal
        isOpen={activeMessage !== null}
        onClose={() => setActiveMessage(null)}
        title={activeMessage ? `Message Details - ${activeMessage.member_name}` : 'Message Preview'}
      >
        {activeMessage && (
          <div className="space-y-5">
            {/* Phone & Normalized Phone Specs */}
            <div className="flex items-center justify-between p-3 bg-zinc-50 border border-zinc-200 rounded-md text-xs font-medium text-zinc-700">
              <div>
                <span className="text-zinc-400">Stored Phone: </span>
                <span className="font-mono text-zinc-900 font-semibold">{activeMessage.phone}</span>
              </div>
              <div>
                <span className="text-zinc-400">Normalized wa.me Phone: </span>
                <span className="font-mono text-zinc-900 font-semibold">{activeMessage.normalized_phone}</span>
              </div>
            </div>

            {/* Generated Message Text Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-700 uppercase tracking-wider">
                  Generated Text Preview
                </label>
                <button
                  onClick={() => handleCopyText(activeMessage.message_text)}
                  className="text-xs text-zinc-700 hover:text-zinc-950 flex items-center gap-1 font-semibold"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Text'}
                </button>
              </div>

              <div className="p-4 bg-zinc-900 text-zinc-100 rounded-lg font-mono text-xs whitespace-pre-wrap leading-relaxed shadow-inner border border-zinc-800">
                {activeMessage.message_text}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 flex items-center justify-between border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setActiveMessage(null)}
                className="btn-outline"
              >
                Close
              </button>

              <a
                href={activeMessage.whatsapp_link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-black"
              >
                Launch WhatsApp Chat
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
