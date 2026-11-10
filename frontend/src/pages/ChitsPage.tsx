import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getChits, createChit, updateChit, getMembers, toggleChitActive, deleteChit } from '../services/api';
import { Chit, ChitCreate, MemberShareItem } from '../types';
import { Modal } from '../components/Modal';
import { MultiSelect } from '../components/MultiSelect';
import { Layers, Plus, Edit3, Users, CheckCircle, XCircle, MoreVertical, Trash2, AlertTriangle } from 'lucide-react';

export const ChitsPage: React.FC = () => {
  const queryClient = useQueryClient();

  // State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChit, setEditingChit] = useState<Chit | null>(null);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [chitToDelete, setChitToDelete] = useState<Chit | null>(null);

  // Close three-dots menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    if (openMenuId !== null) {
      window.addEventListener('click', handleClickOutside);
    }
    return () => {
      window.removeEventListener('click', handleClickOutside);
    };
  }, [openMenuId]);

  // Form State
  const [name, setName] = useState('');
  const [active, setActive] = useState(true);
  const [selectedMemberShares, setSelectedMemberShares] = useState<MemberShareItem[]>([]);

  // Computed
  const selectedMemberIds = selectedMemberShares.map(ms => ms.member_id);
  const totalShares = selectedMemberShares.reduce((sum, ms) => sum + (Number(ms.share_count) || 1), 0);

  // Queries
  const { data: chits = [], isLoading: isLoadingChits } = useQuery({
    queryKey: ['chits'],
    queryFn: () => getChits(false),
  });

  const { data: allMembers = [] } = useQuery({
    queryKey: ['members'],
    queryFn: getMembers,
  });

  // Transform members for searchable MultiSelect
  const memberOptions = allMembers.map((m) => ({
    id: m.id,
    label: m.name,
    sublabel: m.phone,
  }));

  // Mutations
  const createMutation = useMutation({
    mutationFn: createChit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chits'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      closeModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ChitCreate> }) => updateChit(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chits'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      closeModal();
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) => toggleChitActive(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chits'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteChit(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chits'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyAmounts'] });
      queryClient.invalidateQueries({ queryKey: ['monthlySummary'] });
      queryClient.invalidateQueries({ queryKey: ['monthlyMessages'] });
      setChitToDelete(null);
    },
  });

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingChit(null);
    setName('');
    setActive(true);
    setSelectedMemberShares([]);
  };

  const handleOpenCreate = () => {
    setName('');
    setActive(true);
    setSelectedMemberShares([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (chit: Chit) => {
    setEditingChit(chit);
    setName(chit.name);
    setActive(chit.active);
    setSelectedMemberShares(chit.member_shares || []);
    setIsModalOpen(true);
  };

  const handleMemberSelectionChange = (newIds: number[]) => {
    setSelectedMemberShares(prev => {
      return newIds.map(id => {
        const existing = prev.find(ms => ms.member_id === id);
        return existing ? existing : { member_id: id, share_count: 1 };
      });
    });
  };

  const handleShareCountChange = (memberId: number, count: number) => {
    if (count < 1 || isNaN(count)) count = 1;
    setSelectedMemberShares(prev => prev.map(ms => ms.member_id === memberId ? { ...ms, share_count: count } : ms));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload: ChitCreate = {
      name: name.trim(),
      active,
      member_shares: selectedMemberShares,
    };

    if (editingChit) {
      updateMutation.mutate({ id: editingChit.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-zinc-900">All Chit Groups</h3>
          <p className="text-xs text-zinc-500">
            Never delete completed chits — toggle status between Active and Inactive instead.
          </p>
        </div>

        <button onClick={handleOpenCreate} className="btn-black">
          <Plus className="w-4 h-4" />
          Create Chit Group
        </button>
      </div>

      {/* Table Card */}
      <div className="card-sharp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="table-header">Chit Group Name</th>
                <th className="table-header text-center">Assigned Members Count</th>
                <th className="table-header text-center">Status</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoadingChits ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-zinc-500 font-medium">
                    Loading chit groups...
                  </td>
                </tr>
              ) : chits.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-sm text-zinc-500 font-medium">
                    No chit groups created yet. Click "Create Chit Group" to add your first chit.
                  </td>
                </tr>
              ) : (
                chits.map((chit) => (
                  <tr key={chit.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-zinc-100 border border-zinc-300 text-zinc-900 flex items-center justify-center font-bold text-xs">
                          <Layers className="w-4 h-4 text-zinc-700" />
                        </div>
                        <span className="font-semibold text-zinc-900">{chit.name}</span>
                      </div>
                    </td>
                    <td className="table-cell text-center">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-800 border border-zinc-200">
                        <Users className="w-3 h-3 text-zinc-500" />
                        {chit.member_count} Members
                      </span>
                    </td>
                    <td className="table-cell text-center">
                      <button
                        onClick={() => toggleActiveMutation.mutate({ id: chit.id, active: !chit.active })}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors border ${
                          chit.active
                            ? 'bg-zinc-900 text-white border-zinc-900 hover:bg-zinc-800'
                            : 'bg-zinc-100 text-zinc-500 border-zinc-200 hover:bg-zinc-200'
                        }`}
                        title="Click to toggle active status"
                      >
                        {chit.active ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            Inactive
                          </>
                        )}
                      </button>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-1.5 relative">
                        <button
                          onClick={() => handleOpenEdit(chit)}
                          className="btn-outline text-xs px-2.5 py-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        {/* Three Dots Action Menu */}
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(openMenuId === chit.id ? null : chit.id);
                            }}
                            className={`p-1.5 rounded-md border text-xs transition-colors ${
                              openMenuId === chit.id
                                ? 'bg-zinc-900 text-white border-zinc-900'
                                : 'border-zinc-300 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                            }`}
                            title="More Actions"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {/* Dropdown Menu */}
                          {openMenuId === chit.id && (
                            <div
                              className="absolute right-0 top-full mt-1 w-48 bg-white border border-zinc-200 rounded-md shadow-xl py-1 z-30 text-left"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleOpenEdit(chit);
                                }}
                                className="w-full text-left px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 flex items-center gap-2 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-zinc-500" />
                                Edit & Assign Members
                              </button>
                              <div className="h-px bg-zinc-100 my-1" />
                              <button
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setChitToDelete(chit);
                                }}
                                className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                                Delete Chit Group
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Create / Edit Chit & Member Assignment */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingChit ? `Edit ${editingChit.name}` : 'Create New Chit Group'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Chit Group Name
            </label>
            <input
              type="text"
              required
              className="input-sharp"
              placeholder="e.g. Gold Chit, Festival Chit, Savings Chit"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="activeCheckbox"
              className="w-4 h-4 accent-zinc-900 rounded border-zinc-300"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            <label htmlFor="activeCheckbox" className="text-xs font-semibold text-zinc-800 cursor-pointer select-none">
              Mark Chit Group as Active
            </label>
          </div>

          {/* Member Assignment Section */}
          <div className="space-y-2 pt-2 border-t border-zinc-100">
            <label className="block text-xs font-semibold text-zinc-800">
              Assign Members to this Chit Group
            </label>
            <MultiSelect
              options={memberOptions}
              selectedIds={selectedMemberIds}
              onChange={handleMemberSelectionChange}
              placeholder="Search members by name or phone..."
            />
            
            {/* Selected Members with Share Counts */}
            {selectedMemberShares.length > 0 && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-zinc-600">
                    Adjust Share Count (if member holds multiple shares)
                  </label>
                  <span className="text-xs font-bold text-zinc-900 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded">
                    Total Shares: {totalShares}
                  </span>
                </div>
                <div className="max-h-48 overflow-y-auto pr-1 space-y-1.5 custom-scrollbar">
                  {selectedMemberShares.map(ms => {
                    const member = allMembers.find(m => m.id === ms.member_id);
                    if (!member) return null;
                    return (
                      <div key={ms.member_id} className="flex items-center justify-between bg-zinc-50 border border-zinc-200 rounded px-3 py-2">
                        <span className="text-sm font-medium text-zinc-800">{member.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Shares:</span>
                          <input
                            type="number"
                            min="1"
                            value={ms.share_count}
                            onChange={(e) => handleShareCountChange(ms.member_id, parseInt(e.target.value) || 1)}
                            className="input-sharp w-16 py-1 px-2 text-center text-sm !min-h-0"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between px-3 py-2 bg-zinc-50 border border-zinc-200 rounded text-xs font-medium text-zinc-600">
                  <span>Assigned Members: <strong className="text-zinc-900 font-semibold">{selectedMemberShares.length}</strong></span>
                  <span>Total Shares: <strong className="text-zinc-900 font-bold">{totalShares}</strong></span>
                </div>
              </div>
            )}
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
              {editingChit ? 'Update Chit Group' : 'Save Chit Group'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Warning Modal */}
      <Modal
        isOpen={chitToDelete !== null}
        onClose={() => setChitToDelete(null)}
        title="Delete Chit Group"
        maxWidth="max-w-md"
      >
        {chitToDelete && (
          <div className="space-y-5">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-red-900">
                  Permanently delete "{chitToDelete.name}"?
                </h4>
                <p className="text-xs text-red-700 leading-relaxed">
                  This will completely delete this chit group, remove all member share assignments ({chitToDelete.member_count} {chitToDelete.member_count === 1 ? 'member' : 'members'}), and delete any saved monthly contribution records for this chit.
                </p>
              </div>
            </div>

            <p className="text-xs text-zinc-500 font-medium">
              Are you sure you want to proceed? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setChitToDelete(null)}
                disabled={deleteMutation.isPending}
                className="btn-outline text-xs px-3.5 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(chitToDelete.id)}
                disabled={deleteMutation.isPending}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold text-xs px-4 py-2 rounded-md shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete Completely'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
