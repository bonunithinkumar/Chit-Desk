import React from 'react';
import { useLocation } from 'react-router-dom';

export const Header: React.FC = () => {
  const location = useLocation();

  const getPageTitle = (path: string) => {
    switch (path) {
      case '/':
        return { title: 'Dashboard', subtitle: 'System metrics & operational overview' };
      case '/members':
        return { title: 'Members Directory', subtitle: 'Manage organizer members and contact information' };
      case '/chits':
        return { title: 'Chit Groups', subtitle: 'Create, edit, and assign members to active chit funds' };
      case '/monthly-entry':
        return { title: 'Monthly Amount Entry', subtitle: 'Input monthly payment amounts for active chit groups' };
      case '/messages':
        return { title: 'Generated Messages', subtitle: 'Review personalized payment texts and open WhatsApp links' };
      case '/settings':
        return { title: 'Settings', subtitle: 'System preferences & application configuration' };
      default:
        return { title: 'ChitDesk', subtitle: 'Single organizer local portal' };
    }
  };

  const { title, subtitle } = getPageTitle(location.pathname);

  return (
    <header className="h-16 px-8 bg-white border-b border-zinc-200 flex items-center justify-between flex-shrink-0">
      <div>
        <h2 className="text-lg font-bold text-zinc-900 tracking-tight">{title}</h2>
        <p className="text-xs text-zinc-500 font-normal">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-900"></span>
          Standalone Desktop Mode
        </span>
      </div>
    </header>
  );
};
