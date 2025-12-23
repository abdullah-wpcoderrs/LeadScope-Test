'use client';

import { useState } from 'react';
import { Lead } from '@/types';
import { X, Download, Search, Filter } from 'lucide-react';
import LeadCard from './LeadCard';
import { useChatStore } from '@/store/chatStore';

interface LeadsPanelProps {
  leads: Lead[];
  isSearching: boolean;
  onClose: () => void;
}

export default function LeadsPanel({ leads, isSearching, onClose }: LeadsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerified, setFilterVerified] = useState<boolean | null>(null);
  const { searchProgress } = useChatStore();

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      !searchTerm ||
      lead.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.organizationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.personEmail?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterVerified === null || lead.emailVerified === filterVerified;

    return matchesSearch && matchesFilter;
  });

  const handleExport = () => {
    // TODO: Implement CSV export
    const csv = [
      ['Name', 'Title', 'Email', 'Company', 'Industry', 'AI Score', 'Email Verified'],
      ...filteredLeads.map((lead) => [
        lead.fullName || '',
        lead.personTitle || '',
        lead.personEmail || '',
        lead.organizationName || '',
        lead.organizationIndustry || '',
        lead.aiScore?.toString() || '',
        lead.emailVerified ? 'Yes' : 'No',
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scope-leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="w-full lg:w-1/2 border-l bg-white flex flex-col">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            Leads Found {!isSearching && `(${leads.length})`}
          </h2>
          {isSearching && (
            <div className="flex items-center gap-2 mt-1">
              <div className="w-32 h-1.5 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
                  style={{ width: `${searchProgress}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground">{searchProgress}%</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            disabled={leads.length === 0}
            className="p-2 hover:bg-secondary rounded-lg transition-colors disabled:opacity-50"
            title="Export to CSV"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterVerified(null)}
            className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
              filterVerified === null
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterVerified(true)}
            className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
              filterVerified === true
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            Verified
          </button>
          <button
            onClick={() => setFilterVerified(false)}
            className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
              filterVerified === false
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary hover:bg-secondary/80'
            }`}
          >
            Unverified
          </button>
        </div>
      </div>

      {/* Leads List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isSearching && leads.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">Searching for leads...</p>
            </div>
          </div>
        )}

        {!isSearching && leads.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Filter className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No leads found yet</p>
            </div>
          </div>
        )}

        {filteredLeads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} />
        ))}

        {leads.length > 0 && filteredLeads.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No leads match your filters</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
