'use client';

import { Lead } from '@/types';
import { Building2, Mail, MapPin, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';

interface LeadCardProps {
  lead: Lead;
}

export default function LeadCard({ lead }: LeadCardProps) {
  const getScoreColor = (score?: number) => {
    if (!score) return 'text-muted-foreground';
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getScoreBgColor = (score?: number) => {
    if (!score) return 'bg-muted';
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-orange-100';
  };

  return (
    <div className="border rounded-lg p-4 hover:border-primary transition-colors bg-white">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{lead.fullName || 'Unknown'}</h3>
          <p className="text-sm text-muted-foreground">{lead.personTitle || 'No title'}</p>
        </div>
        {lead.aiScore !== undefined && (
          <div className={`px-3 py-1 rounded-full ${getScoreBgColor(lead.aiScore)}`}>
            <span className={`text-sm font-semibold ${getScoreColor(lead.aiScore)}`}>
              {lead.aiScore}
            </span>
          </div>
        )}
      </div>

      {/* Company Info */}
      <div className="space-y-2 mb-3">
        {lead.organizationName && (
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{lead.organizationName}</span>
            {lead.organizationNumEmployees && (
              <span className="text-muted-foreground">
                ({lead.organizationNumEmployees}+ employees)
              </span>
            )}
          </div>
        )}

        {lead.personEmail && (
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{lead.personEmail}</span>
            {lead.emailVerified ? (
              <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" title="Verified" />
            ) : (
              <XCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" title="Not verified" />
            )}
          </div>
        )}

        {lead.personLocation && (
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{lead.personLocation}</span>
          </div>
        )}
      </div>

      {/* Service Tags */}
      {lead.serviceTags && lead.serviceTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {lead.serviceTags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Summary */}
      {lead.summary && (
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{lead.summary}</p>
      )}

      {/* Links */}
      <div className="flex gap-2">
        {lead.personLinkedinUrl && (
          <a
            href={lead.personLinkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            LinkedIn Profile
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
        {lead.organizationWebsite && (
          <a
            href={lead.organizationWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Company Website
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}
