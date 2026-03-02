import './style.css';
import { SAMPLE_MARKDOWN, cardsToCsv, parseMarkdownToAnkiCards } from './lib/anki';
import { buildSessionQuestions, questionCountForMinutes } from './lib/drill';
import { applySessionResults, loadState, resetState, saveState, weakestTopics } from './lib/storage';
import { buildTopicSheet } from './data/topicTemplates';
import type { AnkiCard } from './lib/anki';
import type { AppState, Course, CourseFilter, DrillQuestion, Grade, SessionResult, TopicSheet } from './types';

interface DrillSession {
  questions: DrillQuestion[];
  currentIndex: number;
  results: SessionResult[];
  answerVisible: boolean;
  startedAt: string;
}

interface SessionSummary {
  total: number;
  correct: number;
  weakTopics: Array<{ topic: string; accuracy: number; attempts: number }>;
}

type Tab = 'drill' | 'sheet' | 'anki';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('App container not found.');
}

let state: AppState = loadState();
let activeTab: Tab = 'drill';
let session: DrillSession | null = null;
let lastSummary: SessionSummary | null = null;
let generatedSheet: TopicSheet | null = null;
let sheetTopic = '';
let sheetCourse: Course = 'networking';
let sheetNotes = '';
let ankiInput = SAMPLE_MARKDOWN;
let ankiCards: AnkiCard[] = [];
let ankiCsv = '';

const escapeHtml = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

const prettyCourse = (course: CourseFilter): string => {
  if (course === 'all') {
    return 'All Courses';
  }
  return course === 'networking' ? 'Networking' : 'Databases';
};

const nowDate = (): string => new Date().toISOString().slice(0, 10);

const gradeToCorrect = (grade: Grade): boolean => grade === 'good' || grade === 'easy';

const gradeLabel = (grade: Grade): string => {
  if (grade === 'again') {
    return 'Again';
  }
  if (grade === 'hard') {
    return 'Hard';
  }
  if (grade === 'good') {
    return 'Good';
  }
  return 'Easy';
};

const overallAccuracy = (): number => {
  if (state.totalQuestions === 0) {
    return 0;
  }
  return (state.totalCorrect / state.totalQuestions) * 100;
};

const downloadText = (filename: string, content: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const startSession = (course: CourseFilter, minutes: number): void => {
  const questions = buildSessionQuestions(state, { course, minutes });
  session = {
    questions,
    currentIndex: 0,
    results: [],
    answerVisible: false,
    startedAt: nowDate(),
  };
  lastSummary = null;
  render();
};

const finishSession = (): void => {
  if (!session) {
    return;
  }

  state = applySessionResults(state, session.results);
  saveState(state);

  const correct = session.results.filter((result) => result.correct).length;
  lastSummary = {
    total: session.results.length,
    correct,
    weakTopics: weakestTopics(state, 4),
  };

  session = null;
  render();
};

const gradeCurrentQuestion = (grade: Grade): void => {
  if (!session) {
    return;
  }

  const question = session.questions[session.currentIndex];
  session.results.push({
    questionId: question.id,
    topic: question.topic,
    course: question.course,
    grade,
    correct: gradeToCorrect(grade),
  });

  if (session.currentIndex === session.questions.length - 1) {
    finishSession();
    return;
  }

  session.currentIndex += 1;
  session.answerVisible = false;
  render();
};

const buildStatsHtml = (): string => {
  const weak = weakestTopics(state, 3);
  const weakRows =
    weak.length === 0
      ? '<li class="muted">No weak topics yet. Keep drilling to build signal.</li>'
      : weak
          .map(
            (topic) =>
              `<li><span>${escapeHtml(topic.topic)}</span><strong>${Math.round(topic.accuracy * 100)}%</strong></li>`
          )
          .join('');

  return `
    <section class="panel panel-stats">
      <div class="stat-grid">
        <article>
          <p class="label">Study Streak</p>
          <p class="value">${state.streak.current} day${state.streak.current === 1 ? '' : 's'}</p>
          <p class="hint">Best: ${state.streak.best}</p>
        </article>
        <article>
          <p class="label">Sessions</p>
          <p class="value">${state.sessionsCompleted}</p>
          <p class="hint">Tracked locally in this browser</p>
        </article>
        <article>
          <p class="label">Accuracy</p>
          <p class="value">${Math.round(overallAccuracy())}%</p>
          <p class="hint">${state.totalCorrect}/${state.totalQuestions} correct</p>
        </article>
      </div>
      <div class="weak-topics">
        <p class="label">Weak Topics</p>
        <ul>${weakRows}</ul>
      </div>
    </section>
  `;
};

const buildQuestionHtml = (question: DrillQuestion): string => {
  const answerBlock = session?.answerVisible
    ? `
      <div class="answer-box">
        <h4>Answer</h4>
        <pre>${escapeHtml(question.answer)}</pre>
        <p class="hint">${escapeHtml(question.explanation)}</p>
      </div>
      <div class="grade-row">
        <button data-grade="again" class="grade grade-again">Again</button>
        <button data-grade="hard" class="grade grade-hard">Hard</button>
        <button data-grade="good" class="grade grade-good">Good</button>
        <button data-grade="easy" class="grade grade-easy">Easy</button>
      </div>
    `
    : '<button id="show-answer" class="primary">Show Answer</button>';

  return `
    <article class="question-card">
      <p class="question-meta">${escapeHtml(question.course)} · ${escapeHtml(question.topic)} · ${escapeHtml(question.kind)}</p>
      <h3>${escapeHtml(question.prompt)}</h3>
      <label for="workpad" class="label">Show your work (recommended)</label>
      <textarea id="workpad" rows="6" placeholder="Write your answer before revealing..."></textarea>
      ${answerBlock}
    </article>
  `;
};

const buildDrillHtml = (): string => {
  if (!session) {
    const summary =
      lastSummary === null
        ? '<p class="muted">Run a session to get adaptive repetition and weak-topic targeting.</p>'
        : `
          <div class="session-summary">
            <p><strong>Last session:</strong> ${lastSummary.correct}/${lastSummary.total} correct</p>
            ${
              lastSummary.weakTopics.length > 0
                ? `<p class="muted">Focus next: ${lastSummary.weakTopics.map((topic) => escapeHtml(topic.topic)).join(', ')}</p>`
                : '<p class="muted">No weak-topic signal yet. Keep going.</p>'
            }
          </div>
        `;

    return `
      <section class="panel">
        <div class="panel-head">
          <h2>Daily Drill Engine</h2>
          <p>Active recall + immediate feedback for Networking and Databases.</p>
        </div>
        <form id="drill-form" class="stack">
          <label>
            Course
            <select id="course-select" name="course">
              <option value="all">All Courses</option>
              <option value="networking">Networking</option>
              <option value="databases">Databases</option>
            </select>
          </label>
          <label>
            Session Length
            <select id="minutes-select" name="minutes">
              <option value="10">10 minutes (~${questionCountForMinutes(10)} questions)</option>
              <option value="15">15 minutes (~${questionCountForMinutes(15)} questions)</option>
              <option value="20" selected>20 minutes (~${questionCountForMinutes(20)} questions)</option>
            </select>
          </label>
          <button class="primary" type="submit">Start Session</button>
        </form>
        ${summary}
      </section>
    `;
  }

  const currentQuestion = session.questions[session.currentIndex];
  const progress = Math.round((session.currentIndex / session.questions.length) * 100);

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Daily Drill Engine</h2>
        <p>${prettyCourse('all')} · ${session.startedAt} · Question ${session.currentIndex + 1} of ${session.questions.length}</p>
      </div>
      <div class="progress-track" aria-label="session progress">
        <span style="width:${progress}%"></span>
      </div>
      ${buildQuestionHtml(currentQuestion)}
      <button id="end-session" class="ghost">End Session Early</button>
    </section>
  `;
};

const renderSheetHtml = (): string => {
  const summary =
    generatedSheet === null
      ? '<p class="muted">Generate one page per topic after each lecture to force compression and retrieval.</p>'
      : `
        <article class="sheet-output">
          <h3>${escapeHtml(generatedSheet.topic)} (${escapeHtml(generatedSheet.course)})</h3>
          <h4>5-Bullet Summary</h4>
          <ul>${generatedSheet.summary.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          <h4>Key Terms</h4>
          <ul>
            ${generatedSheet.keyTerms
              .map((term) => `<li><strong>${escapeHtml(term.term)}:</strong> ${escapeHtml(term.definition)}</li>`)
              .join('')}
          </ul>
          <h4>Common Mistakes</h4>
          <ul>${generatedSheet.misconceptions.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          <h4>Practice Questions</h4>
          ${generatedSheet.practiceQuestions
            .map(
              (item) => `
                <details>
                  <summary>${escapeHtml(item.question)}</summary>
                  <p>${escapeHtml(item.answer)}</p>
                </details>
              `
            )
            .join('')}
          <h4>10-Minute Mini-Lab</h4>
          <ol>${generatedSheet.miniLab.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
        </article>
      `;

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>1-Page Topic Builder</h2>
        <p>Build a compact sheet you can review in under 5 minutes.</p>
      </div>
      <form id="sheet-form" class="stack">
        <label>
          Topic
          <input id="sheet-topic" name="topic" value="${escapeHtml(sheetTopic)}" placeholder="Subnetting, Normalization, Indexes..." required />
        </label>
        <label>
          Course
          <select id="sheet-course" name="course">
            <option value="networking" ${sheetCourse === 'networking' ? 'selected' : ''}>Networking</option>
            <option value="databases" ${sheetCourse === 'databases' ? 'selected' : ''}>Databases</option>
          </select>
        </label>
        <label>
          Notes (one bullet per line)
          <textarea id="sheet-notes" rows="6" placeholder="Paste quick lecture notes here">${escapeHtml(sheetNotes)}</textarea>
        </label>
        <button class="primary" type="submit">Generate Topic Sheet</button>
      </form>
      ${summary}
    </section>
  `;
};

const renderAnkiHtml = (): string => {
  const exportInfo =
    ankiCards.length === 0
      ? '<p class="muted">Paste markdown notes with Q:/A: blocks, then export Anki CSV.</p>'
      : `<p class="muted">Parsed ${ankiCards.length} card${ankiCards.length === 1 ? '' : 's'}.</p>`;

  return `
    <section class="panel">
      <div class="panel-head">
        <h2>Markdown -> Anki Export</h2>
        <p>Use reasoning-heavy Q/A cards. Keep definitions short, scenarios deep.</p>
      </div>
      <form id="anki-form" class="stack">
        <label>
          Notes Markdown
          <textarea id="anki-input" rows="12">${escapeHtml(ankiInput)}</textarea>
        </label>
        <div class="button-row">
          <button class="primary" type="submit">Parse Notes</button>
          <button id="load-sample" type="button" class="ghost">Load Sample</button>
          <button id="export-csv" type="button" class="ghost" ${ankiCsv ? '' : 'disabled'}>Download CSV</button>
        </div>
      </form>
      ${exportInfo}
      ${
        ankiCards.length === 0
          ? ''
          : `<div class="card-preview"><h4>Card Preview</h4><ul>${ankiCards
              .slice(0, 6)
              .map((card) => `<li><strong>${escapeHtml(card.topic)}:</strong> ${escapeHtml(card.front)}</li>`)
              .join('')}</ul></div>`
      }
    </section>
  `;
};

const render = (): void => {
  app.innerHTML = `
    <main class="layout">
      <header class="hero">
        <p class="eyebrow">CS Learning Platform</p>
        <h1>Your daily training system for Networking + Databases</h1>
        <p class="subtitle">
          Build retrieval reps, run micro-labs, and track weak spots from now through graduation.
        </p>
      </header>

      ${buildStatsHtml()}

      <nav class="tabs" aria-label="Tool sections">
        <button data-tab="drill" class="${activeTab === 'drill' ? 'active' : ''}">Daily Drill</button>
        <button data-tab="sheet" class="${activeTab === 'sheet' ? 'active' : ''}">Topic Sheet</button>
        <button data-tab="anki" class="${activeTab === 'anki' ? 'active' : ''}">Anki Export</button>
      </nav>

      ${activeTab === 'drill' ? buildDrillHtml() : ''}
      ${activeTab === 'sheet' ? renderSheetHtml() : ''}
      ${activeTab === 'anki' ? renderAnkiHtml() : ''}

      <footer class="footer">
        <p>Local-first by design. Your progress is saved in browser storage.</p>
        <button id="reset-progress" class="linkish" type="button">Reset local progress</button>
      </footer>
    </main>
  `;

  bindEvents();
};

const bindEvents = (): void => {
  app.querySelectorAll<HTMLButtonElement>('.tabs button[data-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      activeTab = button.dataset.tab as Tab;
      render();
    });
  });

  const drillForm = app.querySelector<HTMLFormElement>('#drill-form');
  if (drillForm) {
    drillForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(drillForm);
      const course = (formData.get('course') as CourseFilter) ?? 'all';
      const minutes = Number(formData.get('minutes') ?? '20');
      startSession(course, minutes);
    });
  }

  const showAnswer = app.querySelector<HTMLButtonElement>('#show-answer');
  if (showAnswer) {
    showAnswer.addEventListener('click', () => {
      if (session) {
        session.answerVisible = true;
      }
      render();
    });
  }

  app.querySelectorAll<HTMLButtonElement>('button[data-grade]').forEach((button) => {
    button.addEventListener('click', () => {
      const grade = button.dataset.grade as Grade;
      gradeCurrentQuestion(grade);
    });
  });

  const endSession = app.querySelector<HTMLButtonElement>('#end-session');
  if (endSession) {
    endSession.addEventListener('click', () => {
      if (session && session.results.length > 0) {
        finishSession();
        return;
      }
      session = null;
      render();
    });
  }

  const sheetForm = app.querySelector<HTMLFormElement>('#sheet-form');
  if (sheetForm) {
    sheetForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const topicInput = app.querySelector<HTMLInputElement>('#sheet-topic');
      const courseInput = app.querySelector<HTMLSelectElement>('#sheet-course');
      const notesInput = app.querySelector<HTMLTextAreaElement>('#sheet-notes');

      if (!topicInput || !courseInput || !notesInput || !topicInput.value.trim()) {
        return;
      }

      sheetTopic = topicInput.value;
      sheetCourse = courseInput.value as Course;
      sheetNotes = notesInput.value;

      const notes = notesInput.value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      generatedSheet = buildTopicSheet(topicInput.value, sheetCourse, notes);
      render();
    });
  }

  const ankiForm = app.querySelector<HTMLFormElement>('#anki-form');
  if (ankiForm) {
    ankiForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = app.querySelector<HTMLTextAreaElement>('#anki-input');
      if (!input) {
        return;
      }

      ankiInput = input.value;
      ankiCards = parseMarkdownToAnkiCards(ankiInput);
      ankiCsv = cardsToCsv(ankiCards);
      render();
    });
  }

  const loadSample = app.querySelector<HTMLButtonElement>('#load-sample');
  if (loadSample) {
    loadSample.addEventListener('click', () => {
      ankiInput = SAMPLE_MARKDOWN;
      ankiCards = parseMarkdownToAnkiCards(ankiInput);
      ankiCsv = cardsToCsv(ankiCards);
      render();
    });
  }

  const exportCsv = app.querySelector<HTMLButtonElement>('#export-csv');
  if (exportCsv) {
    exportCsv.addEventListener('click', () => {
      if (!ankiCsv) {
        return;
      }
      downloadText('anki_cards.csv', ankiCsv, 'text/csv;charset=utf-8;');
    });
  }

  const resetButton = app.querySelector<HTMLButtonElement>('#reset-progress');
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      resetState();
      state = loadState();
      lastSummary = null;
      session = null;
      render();
    });
  }
};

render();

console.info(
  ['CS Learning Platform ready.', `Track starts: ${nowDate()}.`, `Grades: ${gradeLabel('again')}/${gradeLabel('hard')}/${gradeLabel('good')}/${gradeLabel('easy')}`].join(' ')
);
