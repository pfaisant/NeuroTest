import { domains, impactQuestions, questions } from './data/questions';
import type { AnswerValue, AssessmentResult, DomainResult, SignalLevel } from './types';

function levelFromMean(mean: number): SignalLevel {
  if (mean < 0.75) return 0;
  if (mean < 1.5) return 1;
  if (mean < 2.25) return 2;
  return 3;
}

function meanOf(values: AnswerValue[]): number {
  const answered = values.filter((value): value is Exclude<AnswerValue, null> => value !== null);
  if (answered.length === 0) return 0;
  return answered.reduce<number>((sum, value) => sum + value, 0) / answered.length;
}

export function scoreAssessment(
  answers: Record<string, AnswerValue>,
  impacts: Record<string, AnswerValue>,
  settingsCount: number
): AssessmentResult {
  const domainResults: DomainResult[] = domains.map((domain) => {
    const items = questions.filter((question) => question.domain === domain.id);
    const values = items.map((question) => answers[question.id] ?? null);
    const answered = values.filter((value) => value !== null).length;
    const mean = meanOf(values);
    return {
      domain,
      mean,
      coverage: answered / items.length,
      level: levelFromMean(mean),
      notableAnswers: items.filter((question) => (answers[question.id] ?? 0) >= 2),
    };
  });

  const impactMean = meanOf(impactQuestions.map((question) => impacts[question.id] ?? null));
  const impactLevel = levelFromMean(impactMean);
  const nonPotential = domainResults.filter((result) => result.domain.id !== 'potential');
  const markedCount = nonPotential.filter((result) => result.level >= 2).length;
  const maxLevel = nonPotential.reduce<SignalLevel>(
    (highest, result) => Math.max(highest, result.level) as SignalLevel,
    0
  );

  let overallLevel: SignalLevel = maxLevel;
  if (markedCount >= 2 && impactLevel >= 2) overallLevel = 3;
  else if (markedCount >= 1 && impactLevel >= 1) overallLevel = Math.max(2, overallLevel) as SignalLevel;

  const minimumCoverage = Math.min(...domainResults.map((result) => result.coverage));
  const confidence =
    minimumCoverage < 0.7
      ? 'limited'
      : settingsCount >= 2
        ? 'reinforced'
        : 'useful';

  return {
    domains: domainResults.sort((a, b) => b.mean - a.mean),
    impactMean,
    impactLevel,
    overallLevel,
    confidence,
  };
}

export const signalLabels = [
  'Peu de signaux rapportés',
  'Quelques éléments à surveiller',
  'Signaux suffisamment présents pour en parler',
  'Discussion professionnelle prioritaire',
] as const;

export const potentialLabels = [
  'Peu d’indices rapportés',
  'Quelques indices à observer',
  'Profil cognitif à approfondir si utile',
  'Un bilan psychométrique peut apporter un éclairage',
] as const;
