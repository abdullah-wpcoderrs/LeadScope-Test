// Message types
export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: any;
  createdAt: Date;
}

// Conversation types
export interface Conversation {
  id: string;
  sessionId: string;
  title?: string;
  status: 'active' | 'completed' | 'archived';
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

// Agent response types
export interface AgentResponse {
  status: 'incomplete-data' | 'needs-confirmation' | 'start-google-search';
  mode: 'google_custom_tool';
  serviceKeywords: string[] | null;
  targetLocations: string[] | null;
  companySize: string | null;
  targetIndustries: string[] | null;
  numberOfLeads: number | null;
  titleValidated: boolean;
  replyMessage: string;
  googleSearchMessage: string | null;
  linkedinUrls: string[] | null;
}

// Search query types
export interface SearchQuery {
  id: string;
  conversationId: string;
  serviceKeywords: string[];
  targetIndustries: string[];
  targetLocations: string[];
  companySize?: string;
  numberOfLeads?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  googleSearchQuery?: string;
  totalLeadsFound: number;
  createdAt: Date;
  completedAt?: Date;
}

// Lead types
export interface Lead {
  id: string;
  searchQueryId: string;
  fullName?: string;
  personTitle?: string;
  personEmail?: string;
  personPhone?: string;
  personLocation?: string;
  personLinkedinUrl?: string;
  organizationName?: string;
  organizationIndustry?: string;
  organizationNumEmployees?: number;
  organizationWebsite?: string;
  organizationLinkedinUrl?: string;
  emailStatus?: string;
  emailVerified: boolean;
  hunterScore?: number;
  aiScore?: number;
  scoreBreakdown?: {
    authorityScore: number;
    companyFit: number;
    industryAlignment: number;
    contactQuality: number;
    geographicPriority: number;
  };
  serviceTags: string[];
  summary?: string;
  companyIntelligence?: string;
  dataCompleteness?: number;
  contentSource?: string;
  source?: string;
  enrichedAt?: Date;
  createdAt: Date;
}

// Job types
export interface Job {
  id: string;
  searchQueryId: string;
  jobType: 'scrape' | 'verify' | 'enrich';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  errorMessage?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

// WebSocket event types
export interface ChatMessageEvent {
  sessionId: string;
  message: string;
}

export interface ChatResponseEvent {
  reply: string;
  status: AgentResponse['status'];
  fields?: Partial<AgentResponse>;
}

export interface SearchStartedEvent {
  searchQueryId: string;
  jobId: string;
}

export interface SearchProgressEvent {
  searchQueryId: string;
  progress: number;
  message: string;
  lead?: Partial<Lead>;
}

export interface SearchCompletedEvent {
  searchQueryId: string;
  totalLeads: number;
}

export interface SearchFailedEvent {
  searchQueryId: string;
  error: string;
}
