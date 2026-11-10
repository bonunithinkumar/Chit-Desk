import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Layers, CalendarCheck, MessageSquareText, Settings } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Members', path: '/members', icon: Users },
    { label: 'Chit Groups', path: '/chits', icon: Layers },
    { label: 'Monthly Entry', path: '/monthly-entry', icon: CalendarCheck },
    { label: 'Messages', path: '/messages', icon: MessageSquareText },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-zinc-950 text-zinc-300 flex flex-col h-screen border-r border-zinc-900 flex-shrink-0 select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center border-b border-zinc-900 gap-3">
        <div className="w-8 h-8 rounded bg-zinc-100 text-zinc-950 flex items-center justify-center font-bold text-lg shadow-sm">
          C
        </div>
        <div>
          <h1 className="text-base font-semibold text-white tracking-tight">ChitDesk</h1>
          <p className="text-[11px] text-zinc-400 font-medium">Organizer Portal</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700/50'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/80'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer System Info */}
      <div className="p-4 border-t border-zinc-900 text-xs text-zinc-500 font-mono flex items-center justify-between">
        <span>Local Mode</span>
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
      </div>
    </aside>
  );
};
