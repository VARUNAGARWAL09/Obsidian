'use client';

import { DatabasePopulator } from '@/components/admin/DatabasePopulator';

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-4">
            Obsidian Admin Panel
          </h1>
          <p className="text-slate-400 text-lg">
            Database management and configuration tools
          </p>
        </div>
        
        <DatabasePopulator />
      </div>
    </div>
  );
}