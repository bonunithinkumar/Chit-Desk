import React, { useState, useMemo } from 'react';
import { Search, Check, X } from 'lucide-react';

interface Option {
  id: number;
  label: string;
  sublabel?: string;
}

interface MultiSelectProps {
  options: Option[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  placeholder?: string;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  selectedIds,
  onChange,
  placeholder = 'Search members...'
}) => {
  const [search, setSearch] = useState('');

  const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase()) ||
      (opt.sublabel && opt.sublabel.toLowerCase().includes(search.toLowerCase()))
    );
  }, [options, search]);

  const toggleOption = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((i) => i !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectAll = () => {
    onChange(options.map((o) => o.id));
  };

  const deselectAll = () => {
    onChange([]);
  };

  return (
    <div className="space-y-3">
      {/* Search & Actions Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-400" />
          <input
            type="text"
            className="input-sharp pl-9 text-xs"
            placeholder={placeholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-zinc-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="flex gap-2 text-xs font-medium">
          <button
            type="button"
            onClick={selectAll}
            className="text-zinc-700 hover:text-zinc-950 px-2 py-1 rounded bg-zinc-100 hover:bg-zinc-200"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={deselectAll}
            className="text-zinc-500 hover:text-zinc-800 px-2 py-1 rounded hover:bg-zinc-100"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Options List */}
      <div className="border border-zinc-200 rounded-md max-h-56 overflow-y-auto divide-y divide-zinc-100 bg-white">
        {filteredOptions.length === 0 ? (
          <div className="p-4 text-center text-xs text-zinc-400 font-medium">
            No members found.
          </div>
        ) : (
          filteredOptions.map((opt) => {
            const isSelected = selectedIds.includes(opt.id);
            return (
              <div
                key={opt.id}
                onClick={() => toggleOption(opt.id)}
                className={`px-3 py-2 text-sm flex items-center justify-between cursor-pointer transition-colors ${
                  isSelected ? 'bg-zinc-100/80 font-semibold' : 'hover:bg-zinc-50'
                }`}
              >
                <div>
                  <div className="text-zinc-900 text-xs font-medium">{opt.label}</div>
                  {opt.sublabel && (
                    <div className="text-[11px] text-zinc-400 font-normal">{opt.sublabel}</div>
                  )}
                </div>
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-zinc-900 border-zinc-900 text-white'
                      : 'border-zinc-300 bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="text-xs text-zinc-500 font-medium flex justify-between">
        <span>{selectedIds.length} of {options.length} members selected</span>
      </div>
    </div>
  );
};
