import React from 'react';
import { Settings as SettingsIcon, Sliders, Shield, Database } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="card-sharp p-6 border-l-4 border-l-zinc-900">
        <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-zinc-900" />
          System Settings & Configuration
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          Standalone desktop preferences for ChitDesk single organizer mode.
        </p>
      </div>

      <div className="space-y-4">
        {/* Database Info Card */}
        <div className="card-sharp p-6 space-y-3">
          <div className="flex items-center gap-2 text-zinc-900 font-bold text-sm">
            <Database className="w-4 h-4 text-zinc-700" />
            Database Architecture
          </div>
          <p className="text-xs text-zinc-600 leading-relaxed">
            Database engine running locally on <strong>SQLite</strong> (`chitdesk.db`). Designed using standard relational schemas so SQLite can later be seamlessly replaced with PostgreSQL without changing business logic.
          </p>
          <div className="pt-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded bg-zinc-100 text-zinc-700 text-xs font-mono border border-zinc-200">
              Driver: SQLAlchemy 2.0 ORM
            </span>
          </div>
        </div>

        {/* WhatsApp Link Normalization Policy */}
        <div className="card-sharp p-6 space-y-3">
          <div className="flex items-center gap-2 text-zinc-900 font-bold text-sm">
            <Shield className="w-4 h-4 text-zinc-700" />
            WhatsApp Normalization Rules
          </div>
          <ul className="text-xs text-zinc-600 space-y-1.5 list-disc list-inside font-medium">
            <li>Phone numbers automatically strip <code>+</code>, spaces, and dashes.</li>
            <li>Country codes (e.g. <code>91</code>) are preserved for <code>https://wa.me/</code> link structure.</li>
            <li>No external WhatsApp Business API or third-party webhooks connected in Version 1.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
