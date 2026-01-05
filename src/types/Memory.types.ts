/**
 * Memory system type definitions
 */

import { PageState, AgentAction, ActionResult } from './Agent.types';

export interface MemoryEntry {
  id: string;
  timestamp: number;
  state: PageState;
  action: AgentAction;
  result: ActionResult;
  tags?: string[];
}

export interface StateSnapshot {
  url: string;
  timestamp: number;
  snapshot: PageState;
  hash: string;
}

export interface Pattern {
  id: string;
  scenario: string;
  actions: AgentAction[];
  success: boolean;
  frequency: number;
  lastSeen: number;
}

export interface LearningPattern {
  trigger: string;
  successfulActions: ActionPattern[];
  failedActions: ActionPattern[];
  confidence: number;
}

export interface ActionPattern {
  action: AgentAction;
  successRate: number;
  avgDuration: number;
  timesUsed: number;
}

export interface SessionSummary {
  sessionId: string;
  startTime: number;
  endTime: number;
  totalActions: number;
  successfulActions: number;
  failedActions: number;
  pagesVisited: string[];
  insights: string[];
}

export interface MemoryQuery {
  url?: string;
  actionType?: string;
  success?: boolean;
  timeRange?: { start: number; end: number };
  limit?: number;
}

export interface MemoryStats {
  totalEntries: number;
  uniqueUrls: number;
  successRate: number;
  avgActionsPerPage: number;
  mostVisitedUrl: string;
  mostUsedAction: string;
}