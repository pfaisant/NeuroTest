import { useEffect, useMemo, useState } from 'react';
import { answerOptions, domains, impactQuestions, questions } from './data/questions';
import { potentialLabels, scoreAssessment, signalLabels } from './scoring';
import type { AnswerValue, Draft, Phase, Profile, SafetyAnswers, SignalLevel } from './types';

const DRAFT_KEY = 'neuro-repere-draft-v1';

const defaultProfile: Profile = {
  age: 8,
  respondent: 'parent',
  duration: 'six-months',
  settings: ['home'],
};

const defaultSafety: SafetyAnswers = {
  regression: null,
  danger: null,
  episodes: null,
};

const levelClasses = ['quiet', 'watch', 'discuss', 'priority'] as const;

function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    return draft.version === 1 ? draft : null;
  } catch {
    return null;
  }
}

function formatSavedAt(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function Logo() {
  return (
    <span className="logo-mark" aria-hidden="true">
      N<span>·</span>
    </span>
  );
}

function AppHeader({ onHome, onMethod }: { onHome: () => void; onMethod: () => void }) {
  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={onHome} aria-label="Accueil NeuroRepère">
        <Logo />
        <span>
          <strong>NeuroRepère</strong>
          <small>6–12 ans</small>
        </span>
      </button>
      <nav aria-label="Navigation principale">
        <button type="button" onClick={onMethod}>Méthode & sources</button>
        <span className="privacy-pill"><span /> Local et privé</span>
      </nav>
    </header>
  );
}

function StepBar({ current }: { current: number }) {
  const labels = ['Profil', 'Points de vigilance', '7 domaines', 'Retentissement', 'Repères'];
  return (
    <ol className="step-bar" aria-label="Étapes du questionnaire">
      {labels.map((label, index) => (
        <li key={label} className={index < current ? 'done' : index === current ? 'current' : ''}>
          <span>{index < current ? '✓' : index + 1}</span>
          <small>{label}</small>
        </li>
      ))}
    </ol>
  );
}

function Welcome({ draft, onStart, onResume, onMethod }: {
  draft: Draft | null;
  onStart: () => void;
  onResume: () => void;
  onMethod: () => void;
}) {
  return (
    <main className="page welcome-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Questionnaire parental · 6–12 ans</span>
          <h1>Repérer les signaux.<br /><em>Comprendre le profil.</em></h1>
          <p className="hero-lede">
            Un parcours structuré pour organiser vos observations, voir quels domaines méritent
            d’être discutés et préparer une consultation utile.
          </p>
          <div className="hero-actions">
            <button type="button" className="button primary large" onClick={onStart}>
              Commencer le repérage <span>→</span>
            </button>
            <button type="button" className="button text" onClick={onMethod}>Comment ça fonctionne ?</button>
          </div>
          <div className="trust-row">
            <span>✓ Gratuit</span>
            <span>✓ Sans compte</span>
            <span>✓ 12–15 minutes</span>
            <span>✓ Réponses sur cet appareil</span>
          </div>
        </div>
        <div className="hero-map" aria-label="Les sept domaines explorés">
          <div className="map-center"><Logo /><strong>Un profil,<br />pas une étiquette</strong></div>
          {domains.map((domain, index) => (
            <div className={`map-domain map-${index + 1}`} key={domain.id} style={{ '--domain': domain.color } as React.CSSProperties}>
              <span>{domain.icon}</span>
              <small>{domain.short}</small>
            </div>
          ))}
        </div>
      </section>

      {draft && (
        <section className="resume-panel panel">
          <div>
            <span className="resume-kicker">Questionnaire en cours</span>
            <h2>Vos réponses ont été conservées</h2>
            <p>
              Dernière sauvegarde le {formatSavedAt(draft.savedAt)} · {Object.keys(draft.answers).length}{' '}
              {Object.keys(draft.answers).length === 1 ? 'réponse enregistrée' : 'réponses enregistrées'}.
            </p>
          </div>
          <button type="button" className="button secondary" onClick={onResume}>Reprendre où j’en étais →</button>
        </section>
      )}

      <section className="promise-grid">
        <article>
          <span className="promise-number">01</span>
          <h2>Sept regards complémentaires</h2>
          <p>Communication, attention, apprentissages, nombres, coordination, sensorialité et profil cognitif.</p>
        </article>
        <article>
          <span className="promise-number">02</span>
          <h2>Aucun diagnostic automatique</h2>
          <p>Le résultat parle de signaux observés et de retentissement. Il ne calcule aucune « probabilité » de trouble.</p>
        </article>
        <article>
          <span className="promise-number">03</span>
          <h2>Une prochaine étape concrète</h2>
          <p>Vous repartez avec les observations marquantes et les interlocuteurs adaptés à chaque domaine.</p>
        </article>
      </section>

      <section className="boundary-note">
        <strong>Ce questionnaire est une première étape, pas un examen médical.</strong>
        <p>Il ne confirme ni n’exclut un TSA, un TDAH, un trouble dys, un trouble de la coordination ou un HPI.</p>
      </section>
    </main>
  );
}

function ProfileStep({ profile, onChange, onNext }: {
  profile: Profile;
  onChange: (profile: Profile) => void;
  onNext: () => void;
}) {
  const toggleSetting = (setting: Profile['settings'][number]) => {
    const settings = profile.settings.includes(setting)
      ? profile.settings.filter((item) => item !== setting)
      : [...profile.settings, setting];
    onChange({ ...profile, settings });
  };

  return (
    <main className="page form-page">
      <StepBar current={0} />
      <section className="form-card panel">
        <span className="eyebrow">Étape 1 sur 5</span>
        <h1>Quelques repères avant de commencer</h1>
        <p className="lede">Ils servent uniquement à interpréter vos observations avec prudence. Aucun nom n’est demandé.</p>

        <div className="field-block">
          <label htmlFor="age">Âge de l’enfant</label>
          <select id="age" value={profile.age} onChange={(event) => onChange({ ...profile, age: Number(event.target.value) })}>
            {[6, 7, 8, 9, 10, 11, 12].map((age) => <option key={age} value={age}>{age} ans</option>)}
          </select>
        </div>

        <fieldset className="field-block">
          <legend>Vous répondez en tant que…</legend>
          <div className="choice-grid compact">
            {[
              ['parent', 'Parent'],
              ['guardian', 'Responsable légal'],
              ['relative', 'Proche de la famille'],
              ['other', 'Autre adulte référent'],
            ].map(([value, label]) => (
              <button key={value} type="button" className={profile.respondent === value ? 'selected' : ''}
                onClick={() => onChange({ ...profile, respondent: value as Profile['respondent'] })}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field-block">
          <legend>Depuis combien de temps ces particularités vous interrogent-elles ?</legend>
          <div className="choice-grid">
            {[
              ['recent', 'Moins de 6 mois'],
              ['six-months', 'Entre 6 et 12 mois'],
              ['one-year', 'Plus d’un an'],
              ['early-childhood', 'Depuis la petite enfance'],
            ].map(([value, label]) => (
              <button key={value} type="button" className={profile.duration === value ? 'selected' : ''}
                onClick={() => onChange({ ...profile, duration: value as Profile['duration'] })}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field-block">
          <legend>Dans quels contextes avez-vous des observations fiables ?</legend>
          <p className="field-hint">Plusieurs contextes rendent le profil plus informatif, mais un seul suffit pour commencer.</p>
          <div className="choice-grid compact">
            {[
              ['home', 'À la maison'],
              ['school', 'À l’école'],
              ['activities', 'Activités / famille élargie'],
            ].map(([value, label]) => (
              <button key={value} type="button" className={profile.settings.includes(value as Profile['settings'][number]) ? 'selected' : ''}
                onClick={() => toggleSetting(value as Profile['settings'][number])}>
                {profile.settings.includes(value as Profile['settings'][number]) ? '✓ ' : ''}{label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="form-actions end">
          <button type="button" className="button primary" disabled={profile.settings.length === 0} onClick={onNext}>Continuer →</button>
        </div>
      </section>
    </main>
  );
}

function SafetyStep({ safety, onChange, onBack, onNext }: {
  safety: SafetyAnswers;
  onChange: (safety: SafetyAnswers) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const items: Array<{ key: keyof SafetyAnswers; text: string; detail: string }> = [
    { key: 'regression', text: 'L’enfant a-t-il perdu récemment une capacité qu’il maîtrisait ?', detail: 'Parole, propreté, autonomie, motricité ou contact social, par exemple.' },
    { key: 'danger', text: 'A-t-il parlé de se faire du mal, de mourir, ou présente-t-il un danger immédiat ?', detail: 'Ces signes nécessitent une aide humaine maintenant, indépendamment du questionnaire.' },
    { key: 'episodes', text: 'Présente-t-il des absences, pertes de connaissance ou épisodes moteurs inexpliqués ?', detail: 'Ces manifestations doivent être décrites directement à un médecin.' },
  ];
  const complete = items.every((item) => safety[item.key] !== null);

  return (
    <main className="page form-page">
      <StepBar current={1} />
      <section className="form-card panel">
        <span className="eyebrow">Avant le questionnaire</span>
        <h1>Trois points qui ne doivent pas attendre un score</h1>
        <p className="lede">Répondez simplement oui ou non. Ces réponses ne participent pas au profil par domaine.</p>
        <div className="safety-list">
          {items.map((item) => (
            <article key={item.key} className="safety-item">
              <div><h2>{item.text}</h2><p>{item.detail}</p></div>
              <div className="binary-choices">
                <button type="button" className={safety[item.key] === false ? 'selected' : ''} onClick={() => onChange({ ...safety, [item.key]: false })}>Non</button>
                <button type="button" className={safety[item.key] === true ? 'selected alert' : ''} onClick={() => onChange({ ...safety, [item.key]: true })}>Oui</button>
              </div>
            </article>
          ))}
        </div>
        {safety.danger && (
          <div className="urgent-note" role="alert">
            <strong>Ne restez pas seul avec cette inquiétude.</strong>
            <p>En cas de danger immédiat, appelez le 15 ou le 112. Pour une inquiétude suicidaire, le 3114 répond gratuitement 24 h/24 et 7 j/7.</p>
          </div>
        )}
        <div className="form-actions">
          <button type="button" className="button text" onClick={onBack}>← Retour</button>
          <button type="button" className="button primary" disabled={!complete} onClick={onNext}>Commencer les questions →</button>
        </div>
      </section>
    </main>
  );
}

function QuestionStep({ index, answers, onAnswer, onBack, onNext, onSaveExit }: {
  index: number;
  answers: Record<string, AnswerValue>;
  onAnswer: (value: AnswerValue) => void;
  onBack: () => void;
  onNext: () => void;
  onSaveExit: () => void;
}) {
  const question = questions[index];
  const domain = domains.find((item) => item.id === question.domain)!;
  const hasAnswer = Object.prototype.hasOwnProperty.call(answers, question.id);
  const selected = answers[question.id];
  const domainQuestions = questions.filter((item) => item.domain === domain.id);
  const domainPosition = domainQuestions.findIndex((item) => item.id === question.id) + 1;
  const domainIndex = domains.findIndex((item) => item.id === domain.id);

  return (
    <main className="page question-page">
      <StepBar current={2} />
      <div className="question-shell">
        <aside className="domain-rail" aria-label="Domaines du questionnaire">
          {domains.map((item, itemIndex) => (
            <div key={item.id} className={item.id === domain.id ? 'active' : itemIndex < domainIndex ? 'done' : ''}>
              <span style={{ '--domain': item.color } as React.CSSProperties}>{itemIndex < domainIndex ? '✓' : item.icon}</span>
              <small>{item.short}</small>
            </div>
          ))}
        </aside>
        <section className="question-card panel" style={{ '--domain': domain.color } as React.CSSProperties}>
          <div className="question-meta">
            <span>{domain.icon}</span>
            <div><small>Domaine {domainIndex + 1} sur {domains.length}</small><strong>{domain.title}</strong></div>
            <b>{domainPosition}/{domainQuestions.length}</b>
          </div>
          <div className="progress-track"><span style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
          <div className="question-copy">
            <span className="question-number">Question {index + 1}</span>
            <h1>{question.text}</h1>
            {question.detail && <p>{question.detail}</p>}
            <small>Pensez aux six derniers mois et comparez avec les enfants du même âge.</small>
          </div>
          <div className="answer-list" role="radiogroup" aria-label="Votre réponse">
            {answerOptions.map((option) => (
              <button type="button" role="radio" aria-checked={hasAnswer && selected === option.value}
                className={hasAnswer && selected === option.value ? 'selected' : ''}
                key={option.label} onClick={() => onAnswer(option.value)}>
                <span className="radio-dot" />
                <strong>{option.label}</strong>
                {option.value !== null && <small>{['Absent', 'Occasionnel', 'Régulier', 'Très fréquent'][option.value]}</small>}
              </button>
            ))}
          </div>
          <div className="question-actions">
            <button type="button" className="button text" onClick={onBack}>← Précédent</button>
            <button type="button" className="save-exit" onClick={onSaveExit}>✓ Sauvegarde auto · Quitter</button>
            <button type="button" className="button primary" disabled={!hasAnswer} onClick={onNext}>
              {index === questions.length - 1 ? 'Retentissement →' : 'Question suivante →'}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}

function ImpactStep({ impacts, onAnswer, onBack, onFinish }: {
  impacts: Record<string, AnswerValue>;
  onAnswer: (id: string, value: AnswerValue) => void;
  onBack: () => void;
  onFinish: () => void;
}) {
  const complete = impactQuestions.every((question) => Object.prototype.hasOwnProperty.call(impacts, question.id));
  return (
    <main className="page form-page impact-page">
      <StepBar current={3} />
      <section className="form-card wide panel">
        <span className="eyebrow">Dernière étape</span>
        <h1>Quel est le retentissement dans la vie de l’enfant ?</h1>
        <p className="lede">Une particularité devient surtout importante à explorer lorsqu’elle gêne, fait souffrir ou limite l’autonomie.</p>
        <div className="impact-list">
          {impactQuestions.map((question, index) => (
            <article key={question.id}>
              <div><span>{index + 1}</span><strong>{question.text}</strong></div>
              <div className="impact-options" role="radiogroup" aria-label={question.text}>
                {answerOptions.map((option) => (
                  <button type="button" role="radio"
                    aria-checked={Object.prototype.hasOwnProperty.call(impacts, question.id) && impacts[question.id] === option.value}
                    className={Object.prototype.hasOwnProperty.call(impacts, question.id) && impacts[question.id] === option.value ? 'selected' : ''}
                    key={option.label} onClick={() => onAnswer(question.id, option.value)} title={option.label}>
                    {option.short}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="form-actions">
          <button type="button" className="button text" onClick={onBack}>← Retour</button>
          <button type="button" className="button primary" disabled={!complete} onClick={onFinish}>Voir mes repères →</button>
        </div>
      </section>
    </main>
  );
}

function LevelBadge({ level, potential = false }: { level: SignalLevel; potential?: boolean }) {
  return <span className={`level-badge ${levelClasses[level]}`}>{potential ? potentialLabels[level] : signalLabels[level]}</span>;
}

function Results({ profile, safety, answers, impacts, onRestart, onMethod }: {
  profile: Profile;
  safety: SafetyAnswers;
  answers: Record<string, AnswerValue>;
  impacts: Record<string, AnswerValue>;
  onRestart: () => void;
  onMethod: () => void;
}) {
  const result = useMemo(() => scoreAssessment(answers, impacts, profile.settings.length), [answers, impacts, profile.settings.length]);
  const overallTitles = [
    'Peu de signaux ressortent de vos réponses',
    'Quelques particularités méritent d’être observées',
    'Plusieurs éléments justifient une discussion',
    'Une consultation d’orientation est recommandée',
  ];
  const confidenceLabels = {
    limited: 'Lecture limitée : plusieurs réponses manquent',
    useful: 'Lecture utile à partir d’un seul contexte',
    reinforced: 'Lecture renforcée par plusieurs contextes',
  };
  const urgent = safety.regression || safety.danger || safety.episodes;

  return (
    <main className="page results-page">
      <StepBar current={4} />
      <section className="results-hero panel">
        <div className={`result-orbit ${levelClasses[result.overallLevel]}`}><span>{result.overallLevel + 1}</span><small>niveau de<br />priorité</small></div>
        <div>
          <span className="eyebrow">Synthèse de repérage · {profile.age} ans</span>
          <h1>{overallTitles[result.overallLevel]}</h1>
          <p>Ce résultat décrit les observations rapportées. Il ne confirme ni n’exclut aucun diagnostic.</p>
          <span className="confidence">◉ {confidenceLabels[result.confidence]}</span>
        </div>
        <div className="result-actions no-print">
          <button type="button" className="button primary" onClick={() => window.print()}>Imprimer le rapport</button>
          <button type="button" className="button secondary" onClick={onMethod}>Comprendre la méthode</button>
        </div>
      </section>

      {urgent && (
        <section className="urgent-result" role="alert">
          <strong>Un point signalé doit être traité indépendamment de ce profil.</strong>
          {safety.danger && <p>Danger ou propos suicidaires : appelez le 15/112 en cas d’urgence immédiate, ou le 3114 pour une aide spécialisée 24 h/24.</p>}
          {safety.regression && <p>Perte récente d’une capacité acquise : contactez rapidement le médecin de l’enfant.</p>}
          {safety.episodes && <p>Absences ou épisodes moteurs inexpliqués : décrivez-les au médecin sans attendre un bilan neurodéveloppemental.</p>}
        </section>
      )}

      <section className="results-intro">
        <div><span className="eyebrow">Profil par domaine</span><h2>Où concentrer la discussion</h2></div>
        <p>Les niveaux reflètent une fréquence déclarée, pas une probabilité de trouble. Le retentissement global est évalué séparément.</p>
      </section>

      <div className="domain-results">
        {result.domains.map((domainResult, index) => {
          const potential = domainResult.domain.id === 'potential';
          return (
            <article className="domain-result panel" key={domainResult.domain.id} style={{ '--domain': domainResult.domain.color } as React.CSSProperties}>
              <div className="domain-result-head">
                <span className="domain-rank">{String(index + 1).padStart(2, '0')}</span>
                <span className="domain-icon">{domainResult.domain.icon}</span>
                <div><small>{domainResult.domain.short}</small><h3>{domainResult.domain.title}</h3></div>
                <LevelBadge level={domainResult.level} potential={potential} />
              </div>
              <div className="signal-scale" aria-label={potential ? potentialLabels[domainResult.level] : signalLabels[domainResult.level]}>
                <span style={{ width: `${Math.max(3, (domainResult.mean / 3) * 100)}%` }} />
              </div>
              {domainResult.domain.interpretation && <p className="domain-caveat">{domainResult.domain.interpretation}</p>}
              <div className="next-step">
                <div><small>Interlocuteur possible</small><strong>{domainResult.domain.professional}</strong></div>
                <p>{domainResult.domain.nextStep}</p>
              </div>
              {domainResult.notableAnswers.length > 0 && (
                <details>
                  <summary>{domainResult.notableAnswers.length} observation{domainResult.notableAnswers.length > 1 ? 's' : ''} souvent ou très souvent rapportée{domainResult.notableAnswers.length > 1 ? 's' : ''}</summary>
                  <ul>{domainResult.notableAnswers.map((question) => <li key={question.id}>{question.text}</li>)}</ul>
                </details>
              )}
            </article>
          );
        })}
      </div>

      <section className="impact-summary panel">
        <div><span className="eyebrow">Retentissement global</span><h2>{signalLabels[result.impactLevel]}</h2></div>
        <p>Le retentissement aide à fixer la priorité, mais ne permet pas de savoir quelle en est la cause. Sommeil, anxiété, audition, vision, contexte scolaire et événements de vie doivent aussi être considérés.</p>
      </section>

      <section className="consultation-pack panel">
        <div>
          <span className="eyebrow">Pour votre prochain rendez-vous</span>
          <h2>Transformez les scores en exemples</h2>
        </div>
        <ol>
          <li><span>1</span><p><strong>Choisissez trois situations récentes.</strong> Notez ce qui s’est passé avant, pendant et après.</p></li>
          <li><span>2</span><p><strong>Demandez un regard extérieur.</strong> Enseignant, animateur ou autre parent peuvent décrire un autre contexte.</p></li>
          <li><span>3</span><p><strong>Apportez ce rapport au médecin.</strong> Il pourra vérifier les autres causes possibles et organiser l’orientation.</p></li>
        </ol>
      </section>

      <div className="results-footer no-print">
        <button type="button" className="button danger-text" onClick={onRestart}>Effacer les réponses et recommencer</button>
        <span>Résultats conservés uniquement dans ce navigateur.</span>
      </div>
    </main>
  );
}

function Method({ onBack }: { onBack: () => void }) {
  return (
    <main className="page method-page">
      <button type="button" className="button text back-link" onClick={onBack}>← Retour</button>
      <section className="method-hero">
        <span className="eyebrow">Transparence</span>
        <h1>Ce que mesure NeuroRepère — et ce qu’il ne mesure pas</h1>
        <p>La crédibilité commence par des limites claires. Cette première version est un questionnaire d’orientation original, pas une échelle clinique validée.</p>
      </section>
      <section className="method-grid">
        <article className="panel"><span>01</span><h2>Questions originales</h2><p>Les formulations synthétisent des domaines de signes d’alerte décrits dans les recommandations publiques françaises. Elles ne reproduisent pas les questionnaires protégés.</p></article>
        <article className="panel"><span>02</span><h2>Fréquence, pas probabilité</h2><p>Chaque domaine résume la fréquence des observations. Aucun score ne signifie « X % de chances » d’avoir un trouble.</p></article>
        <article className="panel"><span>03</span><h2>Retentissement séparé</h2><p>Les difficultés scolaires, sociales, familiales et d’autonomie servent à prioriser la discussion sans déterminer sa cause.</p></article>
        <article className="panel"><span>04</span><h2>HPI à part</h2><p>Le haut potentiel n’est ni un trouble ni identifiable ici. Seul un psychologue utilisant des tests psychométriques actualisés peut l’évaluer.</p></article>
      </section>
      <section className="sources panel">
        <h2>Références de cadrage</h2>
        <ul>
          <li><a href="https://www.has-sante.fr/jcms/p_3161334/fr/troubles-du-neurodeveloppement-reperage-et-orientation-des-enfants-a-risque" target="_blank" rel="noreferrer">HAS — Troubles du neurodéveloppement : repérage et orientation</a></li>
          <li><a href="https://www.has-sante.fr/jcms/c_2822893/fr/comment-ameliorer-le-parcours-de-sante-d-un-enfant-avec-troubles-specifiques-du-langage-et-des-apprentissages" target="_blank" rel="noreferrer">HAS — Parcours des troubles du langage et des apprentissages</a></li>
          <li><a href="https://has-sante.fr/jcms/p_3302482/fr/trouble-du-neurodeveloppement/tdah-diagnostic-et-interventions-therapeutiques-aupres-des-enfants-et-adolescents" target="_blank" rel="noreferrer">HAS — TDAH chez l’enfant et l’adolescent</a></li>
          <li><a href="https://www.handicap.gouv.fr/sites/handicap/files/2025-06/Livret-reperage-TND-7-12-ans.pdf" target="_blank" rel="noreferrer">Ministères sociaux — Livret de repérage TND 7–12 ans</a></li>
          <li><a href="https://www.education.gouv.fr/la-scolarisation-des-eleves-intellectuellement-precoces-9878" target="_blank" rel="noreferrer">Éducation nationale — Élèves à haut potentiel</a></li>
        </ul>
        <p className="version-note">Version du questionnaire : 0.1 · Août 2026. Une validation clinique et psychométrique reste nécessaire avant toute revendication de performance diagnostique.</p>
      </section>
    </main>
  );
}

export default function App() {
  const initialDraft = useMemo(() => loadDraft(), []);
  const [availableDraft, setAvailableDraft] = useState<Draft | null>(initialDraft);
  const [phase, setPhase] = useState<Phase>('welcome');
  const [profile, setProfile] = useState<Profile>(initialDraft?.profile ?? defaultProfile);
  const [safety, setSafety] = useState<SafetyAnswers>(initialDraft?.safety ?? defaultSafety);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(initialDraft?.answers ?? {});
  const [impacts, setImpacts] = useState<Record<string, AnswerValue>>(initialDraft?.impacts ?? {});
  const [questionIndex, setQuestionIndex] = useState(initialDraft?.questionIndex ?? 0);
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [previousPhase, setPreviousPhase] = useState<Phase>('welcome');

  useEffect(() => {
    if (!assessmentStarted || phase === 'welcome' || phase === 'method') return;
    const draft: Draft = {
      version: 1,
      savedAt: new Date().toISOString(),
      phase,
      profile,
      safety,
      answers,
      impacts,
      questionIndex,
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      return;
    }
  }, [answers, assessmentStarted, impacts, phase, profile, questionIndex, safety]);

  const startNew = () => {
    setProfile(defaultProfile);
    setSafety(defaultSafety);
    setAnswers({});
    setImpacts({});
    setQuestionIndex(0);
    setAvailableDraft(null);
    setAssessmentStarted(true);
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
    setPhase('profile');
  };

  const resume = () => {
    const draft = loadDraft();
    if (!draft) return;
    setProfile(draft.profile);
    setSafety(draft.safety);
    setAnswers(draft.answers);
    setImpacts(draft.impacts);
    setQuestionIndex(draft.questionIndex);
    setAssessmentStarted(true);
    setPhase(draft.phase === 'welcome' || draft.phase === 'method' ? 'profile' : draft.phase);
  };

  const saveAndExit = () => {
    const draft: Draft = { version: 1, savedAt: new Date().toISOString(), phase, profile, safety, answers, impacts, questionIndex };
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* storage unavailable */ }
    setAvailableDraft(draft);
    setAssessmentStarted(false);
    setPhase('welcome');
  };

  const restart = () => {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
    setAvailableDraft(null);
    setAssessmentStarted(false);
    setPhase('welcome');
    setAnswers({});
    setImpacts({});
    setSafety(defaultSafety);
    setQuestionIndex(0);
  };

  const goHome = () => {
    if (assessmentStarted && !['results', 'welcome', 'method'].includes(phase)) {
      saveAndExit();
      return;
    }
    setPhase('welcome');
  };

  const openMethod = () => {
    setPreviousPhase(phase);
    setPhase('method');
  };

  let content: React.ReactNode;
  if (phase === 'welcome') {
    content = <Welcome draft={availableDraft} onStart={startNew} onResume={resume} onMethod={openMethod} />;
  } else if (phase === 'profile') {
    content = <ProfileStep profile={profile} onChange={setProfile} onNext={() => setPhase('safety')} />;
  } else if (phase === 'safety') {
    content = <SafetyStep safety={safety} onChange={setSafety} onBack={() => setPhase('profile')} onNext={() => setPhase('questions')} />;
  } else if (phase === 'questions') {
    content = (
      <QuestionStep
        index={questionIndex}
        answers={answers}
        onAnswer={(value) => setAnswers((current) => ({ ...current, [questions[questionIndex].id]: value }))}
        onBack={() => questionIndex === 0 ? setPhase('safety') : setQuestionIndex((index) => index - 1)}
        onNext={() => questionIndex === questions.length - 1 ? setPhase('impact') : setQuestionIndex((index) => index + 1)}
        onSaveExit={saveAndExit}
      />
    );
  } else if (phase === 'impact') {
    content = <ImpactStep impacts={impacts} onAnswer={(id, value) => setImpacts((current) => ({ ...current, [id]: value }))}
      onBack={() => { setQuestionIndex(questions.length - 1); setPhase('questions'); }} onFinish={() => setPhase('results')} />;
  } else if (phase === 'results') {
    content = <Results profile={profile} safety={safety} answers={answers} impacts={impacts} onRestart={restart} onMethod={openMethod} />;
  } else {
    content = <Method onBack={() => setPhase(previousPhase === 'method' ? 'welcome' : previousPhase)} />;
  }

  return (
    <div className="app-shell">
      <AppHeader onHome={goHome} onMethod={openMethod} />
      {content}
      <footer className="app-footer no-print">
        <span>NeuroRepère</span>
        <p>Outil d’orientation non diagnostique · Données conservées localement</p>
        <button type="button" onClick={openMethod}>Méthode & sources</button>
      </footer>
    </div>
  );
}
