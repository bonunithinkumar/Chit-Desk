import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getChits, createChit, updateChit, getMembers, toggleChitActive } from '../services/api';
import { Chit, ChitCreate } from '../types';
import { Modal } from '../components/Modal';
import { MultiSelect } from '../components/MultiSelect';
import { Layers, Plus, Edit3, Users, CheckCircle, XCircle } from 'lucide-react';

export const ChitsPage: React.FC = () => {
  const queryClient = useQueryClient();

  // State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChit, setEditingChit] = useState<Chit | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [active, setActive] = useState(true);
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>([]);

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

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingChit(null);
    setName('');
    setActive(true);
    setSelectedMemberIds([]);
  };

  const handleOpenCreate = () => {
    setName('');
    setActive(true);
    setSelectedMemberIds([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (chit: Chit) => {
    setEditingChit(chit);
    setName(chit.name);
    setActive(chit.active);
    setSelectedMemberIds(chit.member_ids || []);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload: ChitCreate = {
      name: name.trim(),
      active,
      member_ids: selectedMemberIds,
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
                      <button
                        onClick={() => handleOpenEdit(chit)}
                        className="btn-outline text-xs px-3 py-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit & Assign Members
                      </button>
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
              onChange={setSelectedMemberIds}
              placeholder="Search members by name or phone..."
            />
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
    </div>
  );
};
