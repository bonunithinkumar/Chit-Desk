import React from 'react';
import { Calendar } from 'lucide-react';

interface MonthPickerProps {
  value: string; // e.g. "July 2026"
  onChange: (newValue: string) => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

export const MonthPicker: React.FC<MonthPickerProps> = ({ value, onChange }) => {
  // Parse "July 2026" into month and year
  const parts = value.trim().split(' ');
  const currentMonth = parts[0] && MONTHS.includes(parts[0]) ? parts[0] : 'July';
  const currentYear = parts[1] && !isNaN(parseInt(parts[1], 10)) ? parseInt(parts[1], 10) : 2026;

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(`${e.target.value} ${currentYear}`);
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(`${currentMonth} ${e.target.value}`);
  };

  return (
    <div className="inline-flex items-center gap-2 bg-zinc-50 border border-zinc-300 rounded-md p-1.5 shadow-2xs">
      <Calendar className="w-4 h-4 text-zinc-700 ml-1" />
      
      {/* Month Select Dropdown */}
      <select
        value={currentMonth}
        onChange={handleMonthChange}
        className="bg-white border border-zinc-200 rounded px-2.5 py-1 text-xs font-semibold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 cursor-pointer"
      >
        {MONTHS.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      {/* Year Select Dropdown */}
      <select
        value={currentYear}
        onChange={handleYearChange}
        className="bg-white border border-zinc-200 rounded px-2 py-1 text-xs font-semibold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 cursor-pointer"
      >
        {YEARS.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
};
