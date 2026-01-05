/**
 * Core type definitions for the AI Agent system
 */

export interface PageState {
  url: string;
  title: string;
  html: string;
  screenshot: string; // Base64 encoded
  dom: DOMAnalysis;
  metrics: PageMetrics;
  timestamp: number;
}

export interface DOMAnalysis {
  interactiveElements: InteractiveElement[];
  forms: FormElement[];
  links: LinkElement[];
  images: ImageElement[];
  structure: PageStructure;
}

export interface InteractiveElement {
  type: 'button' | 'link' | 'input' | 'select' | 'textarea';
  selector: string;
  text: string;
  visible: boolean;
  clickable: boolean;
  attributes: Record<string, string>;
  position: ElementPosition;
}

export interface FormElement {
  selector: string;
  fields: FormField[];
  submitButton?: InteractiveElement;
  action: string;
  method: string;
}

export interface FormField {
  name: string;
  type: string;
  label?: string;
  required: boolean;
  placeholder?: string;
  selector: string;
}

export interface LinkElement {
  href: string;
  text: string;
  selector: string;
  external: boolean;
}

export interface ImageElement {
  src: string;
  alt: string;
  selector: string;
  visible: boolean;
}

export interface PageStructure {
  headings: { level: number; text: string; selector: string }[];
  navigation: { type: string; items: string[] }[];
  mainContent: string;
  footer?: string;
}

export interface ElementPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PageMetrics {
  loadTime: number;
  domContentLoaded: number;
  firstContentfulPaint: number;
  totalElements: number;
  jsErrors: string[];
  consoleWarnings: string[];
}

export interface AgentAction {
  type: ActionType;
  target?: string;
  value?: string;
  reasoning: ActionReasoning;
  metadata?: Record<string, any>;
}

export type ActionType =
  | 'navigate'
  | 'click'
  | 'type'
  | 'select'
  | 'scroll'
  | 'wait'
  | 'screenshot'
  | 'analyze'
  | 'complete';

export interface ActionReasoning {
  goal: string;
  observation: string;
  alternativesConsidered: string[];
  whyChosen: string;
  confidence: number;
  expectedOutcome: string;
}

export interface ActionResult {
  success: boolean;
  action: AgentAction;
  stateAfter: PageState;
  errors?: string[];
  duration: number;
  sideEffects?: string[];
}

export interface AgentInsight {
  type: InsightType;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  evidence: string[];
  recommendation?: string;
  timestamp: number;
}

export type InsightType =
  | 'usability'
  | 'performance'
  | 'accessibility'
  | 'functionality'
  | 'design'
  | 'security'
  | 'seo';

export interface AgentStrategy {
  goal: string;
  steps: StrategyStep[];
  alternativePaths: string[];
  estimatedSteps: number;
  complexity: 'simple' | 'medium' | 'complex';
}

export interface StrategyStep {
  description: string;
  actionType: ActionType;
  optional: boolean;
  expectedState: string;
}

export interface ConversationContext {
  sessionId: string;
  goal: string;
  history: ConversationEntry[];
  totalActions: number;
  startTime: number;
}

export interface ConversationEntry {
  timestamp: number;
  state: PageState;
  action: AgentAction;
  result: ActionResult;
  insights: AgentInsight[];
}

export interface LearningEntry {
  scenario: string;
  action: AgentAction;
  success: boolean;
  reason: string;
  timestamp: number;
}

export interface AgentConfig {
  maxSteps: number;
  timeoutMs: number;
  screenshotQuality: number;
  enableVision: boolean;
  enableLearning: boolean;
  aggressiveness: 'conservative' | 'balanced' | 'aggressive';
  focusAreas: InsightType[];
}