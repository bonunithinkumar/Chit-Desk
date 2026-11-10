import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getMonthlyMessages } from '../services/api';
import { GeneratedMessage } from '../types';
import { Modal } from '../components/Modal';
import { MonthPicker } from '../components/MonthPicker';
import { MessageSquare, ExternalLink, Phone, Copy, Check, Eye, Search } from 'lucide-react';

export const MessagesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMonth = searchParams.get('month') || 'July 2026';

  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [activeMessage, setActiveMessage] = useState<GeneratedMessage | null>(null);
  const [isViewAllOpen, setIsViewAllOpen] = useState(false);
  const [viewAllSearch, setViewAllSearch] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    if (searchParams.get('month')) {
      setSelectedMonth(searchParams.get('month')!);
    }
  }, [searchParams]);

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['monthlyMessages', selectedMonth],
    queryFn: () => getMonthlyMessages(selectedMonth),
  });

  const handleCopyText = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredViewAllMessages = messages.filter((msg) =>
    msg.member_name.toLowerCase().includes(viewAllSearch.toLowerCase()) ||
    msg.phone.includes(viewAllSearch)
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="card-sharp p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Generated Payment Messages</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Personalized payment details auto-calculated for members with active chit amounts in {selectedMonth}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month & Year Picker Dropdown */}
          <MonthPicker value={selectedMonth} onChange={setSelectedMonth} />

          {/* View All Messages At Once Button */}
          {messages.length > 0 && (
            <button
              onClick={() => setIsViewAllOpen(true)}
              className="btn-black text-xs px-3.5 py-2 inline-flex items-center gap-2 shadow-xs"
            >
              <Eye className="w-4 h-4" />
              View All Messages ({messages.length})
            </button>
          )}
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

      {/* Single Message Modal */}
      <Modal
        isOpen={activeMessage !== null}
        onClose={() => setActiveMessage(null)}
        title={activeMessage ? `Message Details - ${activeMessage.member_name}` : 'Message Preview'}
      >
        {activeMessage && (
          <div className="space-y-5">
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

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-700 uppercase tracking-wider">
                  Generated Text Preview
                </label>
                <button
                  onClick={() => handleCopyText(activeMessage.member_id, activeMessage.message_text)}
                  className="text-xs text-zinc-700 hover:text-zinc-950 flex items-center gap-1 font-semibold"
                >
                  {copiedId === activeMessage.member_id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === activeMessage.member_id ? 'Copied!' : 'Copy Text'}
                </button>
              </div>

              <div className="p-4 bg-zinc-900 text-zinc-100 rounded-lg font-mono text-xs whitespace-pre-wrap leading-relaxed shadow-inner border border-zinc-800">
                {activeMessage.message_text}
              </div>
            </div>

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

      {/* VIEW ALL MESSAGES AT ONCE CONSOLIDATED MODAL */}
      <Modal
        isOpen={isViewAllOpen}
        onClose={() => setIsViewAllOpen(false)}
        title={`All Payment Messages Review - ${selectedMonth} (${messages.length} Members)`}
        maxWidth="max-w-4xl"
      >
        <div className="space-y-4">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
            <input
              type="text"
              className="input-sharp pl-9 text-xs"
              placeholder="Search member name or phone in message list..."
              value={viewAllSearch}
              onChange={(e) => setViewAllSearch(e.target.value)}
            />
          </div>

          {/* Messages Grid / List */}
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            {filteredViewAllMessages.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-400 font-medium">
                No matching member messages found.
              </div>
            ) : (
              filteredViewAllMessages.map((msg) => (
                <div key={msg.member_id} className="card-sharp p-4 space-y-3 bg-zinc-50/50 border-zinc-200">
                  <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
                    <div>
                      <span className="font-bold text-sm text-zinc-900">{msg.member_name}</span>
                      <span className="ml-3 font-mono text-xs text-zinc-500">{msg.phone}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-zinc-900 bg-zinc-100 px-2.5 py-0.5 rounded border border-zinc-200">
                        Total: ₹{msg.total_amount}
                      </span>
                      <button
                        onClick={() => handleCopyText(msg.member_id, msg.message_text)}
                        className="text-xs text-zinc-700 hover:text-zinc-950 flex items-center gap-1 font-medium bg-white px-2 py-1 rounded border border-zinc-300"
                      >
                        {copiedId === msg.member_id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        {copiedId === msg.member_id ? 'Copied' : 'Copy'}
                      </button>
                      <a
                        href={msg.whatsapp_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-black text-xs py-1 px-2.5 inline-flex"
                      >
                        WhatsApp
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Text preview */}
                  <pre className="p-3 bg-zinc-900 text-zinc-100 rounded-md font-mono text-xs whitespace-pre-wrap leading-normal border border-zinc-800">
                    {msg.message_text}
                  </pre>
                </div>
              ))
            )}
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-zinc-100">
            <span className="text-xs text-zinc-500 font-medium">
              Showing {filteredViewAllMessages.length} of {messages.length} generated messages
            </span>
            <button onClick={() => setIsViewAllOpen(false)} className="btn-outline">
              Done Cross-Verifying
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
