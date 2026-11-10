import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMembers, createMember, updateMember, deleteMember } from '../services/api';
import { Member, MemberCreate } from '../types';
import { Modal } from '../components/Modal';
import { Search, UserPlus, Edit2, Trash2, Phone } from 'lucide-react';

const COUNTRY_CODES = [
  { code: '+91', label: '+91' },
  { code: '+1', label: '+1' },
  { code: '+44', label: '+44' },
  { code: '+971', label: '+971' },
  { code: '+65', label: '+65' },
];

export const MembersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneDigits, setPhoneDigits] = useState('');

  // Query members
  const { data: members = [], isLoading } = useQuery({
    queryKey: ['members'],
    queryFn: getMembers,
  });

  // Filter members
  const filteredMembers = useMemo(() => {
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.phone.includes(search)
    );
  }, [members, search]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: createMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['chits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<MemberCreate> }) => updateMember(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['chits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      closeModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMember,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['chits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const closeModal = () => {
    setIsAddOpen(false);
    setEditingMember(null);
    setName('');
    setCountryCode('+91');
    setPhoneDigits('');
  };

  const handleOpenAdd = () => {
    setName('');
    setCountryCode('+91');
    setPhoneDigits('');
    setIsAddOpen(true);
  };

  const handleOpenEdit = (member: Member) => {
    setEditingMember(member);
    setName(member.name);

    // Auto-detect country code from existing member phone string
    const foundCode = COUNTRY_CODES.find((c) => member.phone.startsWith(c.code));
    if (foundCode) {
      setCountryCode(foundCode.code);
      setPhoneDigits(member.phone.replace(foundCode.code, '').trim());
    } else {
      setCountryCode('+91');
      setPhoneDigits(member.phone.replace(/^\+\d+\s*/, '').trim());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDigits = phoneDigits.replace(/\D/g, '');
    if (!name.trim() || !cleanDigits) return;

    const fullPhone = `${countryCode} ${cleanDigits}`;

    if (editingMember) {
      updateMutation.mutate({ id: editingMember.id, data: { name: name.trim(), phone: fullPhone } });
    } else {
      createMutation.mutate({ name: name.trim(), phone: fullPhone });
    }
  };

  const handleDelete = (member: Member) => {
    if (window.confirm(`Are you sure you want to delete member "${member.name}"?`)) {
      deleteMutation.mutate(member.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
          <input
            type="text"
            className="input-sharp pl-9 text-sm"
            placeholder="Search by member name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Add Button */}
        <button onClick={handleOpenAdd} className="btn-black">
          <UserPlus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Table Card */}
      <div className="card-sharp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header">Member Name</th>
                <th className="table-header">Phone Number</th>
                <th className="table-header text-center">Assigned Chits</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-zinc-500 font-medium">
                    Loading member directory...
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-zinc-500 font-medium">
                    {search ? 'No members match your search criteria.' : 'No members added yet. Click "Add Member" to get started.'}
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-zinc-900 text-white flex items-center justify-center font-bold text-xs">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-zinc-900">{member.name}</span>
                      </div>
                    </td>
                    <td className="table-cell font-mono text-zinc-600">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-zinc-400" />
                        {member.phone}
                      </div>
                    </td>
                    <td className="table-cell text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-800 border border-zinc-200">
                        {member.chit_count} {member.chit_count === 1 ? 'Chit' : 'Chits'}
                      </span>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(member)}
                          className="p-1.5 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded transition-colors"
                          title="Edit member"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(member)}
                          className="p-1.5 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded transition-colors"
                          title="Delete member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isAddOpen || editingMember !== null}
        onClose={closeModal}
        title={editingMember ? 'Edit Member Details' : 'Add New Member'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              className="input-sharp"
              placeholder="e.g. Ravi Kumar"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Phone Number
            </label>
            
            {/* Unified Side-by-Side Phone Input Group */}
            <div className="flex items-center rounded-md border border-zinc-300 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 overflow-hidden bg-white">
              <select
                className="bg-zinc-100 text-zinc-900 font-mono font-semibold text-xs py-2.5 px-3 border-r border-zinc-300 focus:outline-none cursor-pointer shrink-0"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>

              <input
                type="text"
                inputMode="numeric"
                required
                className="w-full px-3 py-2 text-sm font-mono text-zinc-900 placeholder-zinc-400 focus:outline-none bg-transparent"
                placeholder="e.g. 9876543210"
                value={phoneDigits}
                onChange={(e) => setPhoneDigits(e.target.value)}
              />
            </div>
            
            <p className="text-[11px] text-zinc-500 mt-1.5">
              Saved format: <span className="font-mono font-semibold text-zinc-800">{countryCode} {phoneDigits || '9876543210'}</span>
            </p>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-100">
            <button type="button" onClick={closeModal} className="btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="btn-black"
            >
              {editingMember ? 'Save Changes' : 'Create Member'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
