export type Phase = 'welcome' | 'profile' | 'safety' | 'questions' | 'impact' | 'results' | 'method';

export type DomainId =
  | 'social'
  | 'attention'
  | 'language'
  | 'maths'
  | 'motor'
  | 'sensory'
  | 'potential';

export type AnswerValue = 0 | 1 | 2 | 3 | null;
export type SignalLevel = 0 | 1 | 2 | 3;

export interface Question {
  id: string;
  domain: DomainId;
  text: string;
  detail?: string;
}

export interface DomainDefinition {
  id: DomainId;
  short: string;
  title: string;
  description: string;
  color: string;
  icon: string;
  professional: string;
  nextStep: string;
  interpretation?: string;
}

export interface Profile {
  age: number;
  respondent: 'parent' | 'guardian' | 'relative' | 'other';
  duration: 'recent' | 'six-months' | 'one-year' | 'early-childhood';
  settings: Array<'home' | 'school' | 'activities'>;
}

export interface SafetyAnswers {
  regression: boolean | null;
  danger: boolean | null;
  episodes: boolean | null;
}

export interface Draft {
  version: 1;
  savedAt: string;
  phase: Phase;
  profile: Profile;
  safety: SafetyAnswers;
  answers: Record<string, AnswerValue>;
  impacts: Record<string, AnswerValue>;
  questionIndex: number;
}

export interface DomainResult {
  domain: DomainDefinition;
  mean: number;
  coverage: number;
  level: SignalLevel;
  notableAnswers: Question[];
}

export interface AssessmentResult {
  domains: DomainResult[];
  impactMean: number;
  impactLevel: SignalLevel;
  overallLevel: SignalLevel;
  confidence: 'limited' | 'useful' | 'reinforced';
}
