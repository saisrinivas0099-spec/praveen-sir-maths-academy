
import React, { useMemo, useState } from 'react';
import {
  BookOpen, LayoutDashboard, ClipboardList, Trophy, Settings, Search,
  Bell, ChevronDown, ChevronRight, Clock3, Target, Flame, Menu, X,
  Calculator, GraduationCap, PlayCircle, FileText, ArrowUpRight,
  CheckCircle2, LibraryBig, CalendarDays
} from 'lucide-react';

const exams = ['TG IPE', 'AP IPE', 'EAPCET', 'JEE Mains'];

const chapters = [
  { name: 'Functions', questions: 120, progress: 72, tag: 'Algebra' },
  { name: 'Matrices', questions: 95, progress: 48, tag: 'Algebra' },
  { name: 'Trigonometric Ratios', questions: 110, progress: 30, tag: 'Trigonometry' },
  { name: 'Straight Lines', questions: 85, progress: 15, tag: 'Coordinate Geometry' },
  { name: 'Limits and Continuity', questions: 100, progress: 0, tag: 'Calculus' },
  { name: 'Differentiation', questions: 140, progress: 0, tag: 'Calculus' }
];

const books = [
  {
    title: 'Intermediate Mathematics – Volume 1',
    detail: 'First-year Mathematics concepts, formulas and exercises.',
    tag: 'TG IPE / AP IPE'
  },
  {
    title: 'Intermediate Mathematics – Volume 2',
    detail: 'Second-year Mathematics concepts and exercises.',
    tag: 'TG IPE / AP IPE'
  },
  {
    title: 'EAPCET Mathematics',
    detail: 'Chapter-wise concepts and entrance exam practice.',
    tag: 'EAPCET'
  },
  {
    title: 'JEE Mathematics',
    detail: 'Advanced concepts and problem-solving practice.',
    tag: 'JEE Mains'
  }
];

const planners = [
  {
    title: 'Daily Study Planner',
    detail: 'Plan daily topics, practice targets and revision time.',
    tag: 'DAILY'
  },
  {
    title: 'Weekly Study Planner',
    detail: 'Distribute chapters and tests across the week.',
    tag: 'WEEKLY'
  },
  {
    title: 'Monthly Study Planner',
    detail: 'Track syllabus coverage and monthly milestones.',
    tag: 'MONTHLY'
  },
  {
    title: 'Exam Revision Planner',
    detail: 'Prioritise important chapters, mock tests and revision.',
    tag: 'REVISION'
  }
];

const sampleQuestions = [
  {
    q: 'If f(x) = 2x + 3, then f(2) is equal to:',
    options: ['5', '7', '9', '11'],
    answer: 1,
    explanation: 'Substitute x = 2: f(2) = 2(2) + 3 = 7.'
  },
  {
    q: 'The determinant of the identity matrix of order 2 is:',
    options: ['0', '1', '2', '−1'],
    answer: 1,
    explanation: 'The identity matrix is [[1, 0], [0, 1]]. Its determinant is 1.'
  },
  {
    q: 'The value of sin²θ + cos²θ is:',
    options: ['0', '1', '2', 'tan θ'],
    answer: 1,
    explanation: 'Using the fundamental trigonometric identity, sin²θ + cos²θ = 1.'
  }
];

function App() {
  const [active, setActive] = useState('Dashboard');
  const [exam, setExam] = useState('TG IPE');
  const [selectedChapter, setSelectedChapter] = useState('Functions');
  const [search, setSearch] = useState('');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [plannerTasks, setPlannerTasks] = useState({});
  const [newTask, setNewTask] = useState('');

  const filtered = useMemo(
    () => chapters.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase())
    ),
    [search]
  );

  const currentQuestion = sampleQuestions[questionIndex];

  const go = (page) => {
    setActive(page);
    setMobileOpen(false);
    setSubmitted(false);
    setNotice('');
  };

  const startPractice = (chapter) => {
    setSelectedChapter(chapter);
    setQuestionIndex(0);
    setSelected({});
    setSubmitted(false);
    go('Practice');
  };

  const answerQuestion = (index) => {
    if (!submitted) {
      setSelected(prev => ({
        ...prev,
        [questionIndex]: index
      }));
    }
  };

  const score = sampleQuestions.reduce(
    (sum, q, i) => sum + (selected[i] === q.answer ? 1 : 0),
    0
  );

  const addPlannerTask = () => {
    if (!newTask.trim()) return;

    setPlannerTasks(prev => ({
      ...prev,
      [active]: [...(prev[active] || []), newTask.trim()]
    }));

    setNewTask('');
  };

  const Sidebar = () => (
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark">
          <Calculator size={23} />
        </div>

        <div>
          <strong>Praveen Sir</strong>
          <span>Maths Academy</span>
        </div>

        <button
          className="close-menu"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X size={20}/>
        </button>
      </div>

      <div className="nav-label">MENU</div>

      {[
        ['Dashboard', LayoutDashboard],
        ['Question Bank', BookOpen],
        ['Books', LibraryBig],
        ['Planners', CalendarDays],
        ['Practice Tests', ClipboardList],
        ['My Results', Trophy]
      ].map(([name, Icon]) => (
        <button
          key={name}
          className={`nav-item ${active === name ? 'active' : ''}`}
          onClick={() => go(name)}
        >
          <Icon size={19}/>
          <span>{name}</span>
          {(name === 'Books' || name === 'Planners' ||
            name === 'Question Bank') &&
            <ChevronRight className="nav-arrow" size={16}/>
          }
        </button>
      ))}

      <div className="nav-label tools-label">PREFERENCES</div>

      <button
        className={`nav-item ${active === 'Settings' ? 'active' : ''}`}
        onClick={() => go('Settings')}
      >
        <Settings size={19}/>
        <span>Settings</span>
      </button>

      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon">
            <GraduationCap size={20}/>
          </div>
          <strong>Keep learning!</strong>
          <p>Small steps every day lead to big results.</p>
          <button
            onClick={() => setNotice(
              'Keep practising. Your progress is saved in this demo session.'
            )}
          >
            Got it <ArrowUpRight size={14}/>
          </button>
        </div>

        <div className="profile-mini">
          <div className="avatar">PS</div>
          <div>
            <strong>Student</strong>
            <span>Free account</span>
          </div>
          <ChevronDown size={16}/>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="app-shell">
      <Sidebar />

      {mobileOpen && (
        <div
          className="scrim"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu/>
          </button>

          <div className="breadcrumb">
            Academy <ChevronRight size={15}/>
            <strong>{active}</strong>
          </div>

          <div className="top-actions">
            <label className="exam-select-label">Exam</label>

            <select
              value={exam}
              onChange={e => setExam(e.target.value)}
              aria-label="Select exam"
            >
              {exams.map(e => <option key={e}>{e}</option>)}
            </select>

            <button
              className="icon-button"
              onClick={() => setNotice('You are all caught up!')}
              aria-label="Notifications"
            >
              <Bell size={19}/>
              <i/>
            </button>

            <div className="top-avatar">PS</div>
          </div>
        </header>

        <div className="page-content">

          {notice && (
            <div className="notice">
              <CheckCircle2 size={17}/>
              {notice}
              <button onClick={() => setNotice('')}>×</button>
            </div>
          )}

          {/* DASHBOARD */}
          {active === 'Dashboard' && <>
            <section className="welcome-row">
              <div>
                <div className="eyebrow">YOUR LEARNING SPACE</div>
                <h1>Welcome to your <span>Maths journey!</span></h1>
                <p>Learn smart, practise daily, and get exam-ready with Praveen Sir.</p>
              </div>

              <div className="welcome-art">
                <div className="orbit orbit-one"/>
                <div className="orbit orbit-two"/>
                <span>∑</span>
                <small>π · √x · ∫</small>
              </div>
            </section>

            <section className="stats-grid">
              <Stat icon={BookOpen} label="Questions Practised" value="248" note="+18 this week" color="blue"/>
              <Stat icon={Target} label="Accuracy" value="76%" note="Keep improving" color="green"/>
              <Stat icon={Flame} label="Study Streak" value="5 days" note="Your best: 9 days" color="orange"/>
              <Stat icon={Trophy} label="Tests Completed" value="12" note="2 this week" color="purple"/>
            </section>

            <div className="section-heading">
              <div>
                <h2>Choose your exam</h2>
                <p>Continue learning with your target syllabus.</p>
              </div>
              <span className="muted-pill">{exam} selected</span>
            </div>

            <section className="exam-grid">
              {exams.map((item, i) => (
                <button
                  className={`exam-card ${exam === item ? 'chosen' : ''}`}
                  key={item}
                  onClick={() => setExam(item)}
                >
                  <div className={`exam-icon exam-${i}`}>
                    <GraduationCap size={22}/>
                  </div>

                  <div>
                    <strong>{item}</strong>
                    <span>
                      {i === 0 ? 'Telangana Intermediate' :
                       i === 1 ? 'Andhra Pradesh Intermediate' :
                       i === 2 ? 'Engineering Entrance' :
                       'National Engineering Entrance'}
                    </span>
                  </div>

                  {exam === item
                    ? <CheckCircle2 className="chosen-check" size={19}/>
                    : <ChevronRight size={18} className="exam-chevron"/>
                  }
                </button>
              ))}
            </section>

            <div className="section-heading chapter-heading">
              <div>
                <h2>Continue your practice</h2>
                <p>Pick up where you left off.</p>
              </div>
              <button className="text-link" onClick={() => go('Question Bank')}>
                View all chapters <ArrowUpRight size={16}/>
              </button>
            </div>

            <section className="chapter-grid">
              {chapters.slice(0, 3).map(c => (
                <ChapterCard
                  key={c.name}
                  chapter={c}
                  onStart={() => startPractice(c.name)}
                />
              ))}
            </section>

            <section className="bottom-banner">
              <div className="banner-icon"><PlayCircle size={26}/></div>
              <div>
                <strong>Ready for a quick test?</strong>
                <p>Challenge yourself with a short Mathematics practice test.</p>
              </div>
              <button onClick={() => go('Practice Tests')}>
                Start a test <ChevronRight size={16}/>
              </button>
            </section>
          </>}

          {/* QUESTION BANK */}
          {active === 'Question Bank' && <>
            <PageTitle
              title="Question Bank"
              subtitle="Explore chapter-wise Mathematics questions for your exam."
            />

            <div className="filter-row">
              <div className="search-box">
                <Search size={18}/>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search chapters..."
                />
              </div>

              <span className="filter-chip">
                <Calculator size={15}/> Mathematics
              </span>
              <span className="filter-chip">{exam}</span>
            </div>

            <div className="chapter-list">
              {filtered.map(c => (
                <ChapterCard
                  key={c.name}
                  chapter={c}
                  onStart={() => startPractice(c.name)}
                />
              ))}

              {filtered.length === 0 &&
                <p className="empty-state">No chapters found. Try another search.</p>
              }
            </div>
          </>}

          {/* BOOKS */}
          {active === 'Books' && <>
            <PageTitle
              title="Mathematics Books"
              subtitle={`Study materials and reference books for ${exam}.`}
            />

            <div className="section-heading">
              <div>
                <h2>My Bookshelf</h2>
                <p>Browse your Mathematics books and study resources.</p>
              </div>
              <span className="muted-pill">Mathematics</span>
            </div>

            <section className="chapter-grid">
              {books
                .filter(book =>
                  book.tag.includes('TG IPE') ||
                  book.tag.includes('AP IPE') ||
                  book.tag.includes(exam.split(' ')[0]) ||
                  exam === 'JEE Mains' && book.tag.includes('JEE')
                )
                .map(book => (
                  <article className="chapter-card" key={book.title}>
                    <div className="chapter-top">
                      <div className="chapter-symbol">
                        <BookOpen size={19}/>
                      </div>
                      <span>{book.tag}</span>
                    </div>

                    <h3>{book.title}</h3>
                    <p>{book.detail}</p>

                    <button
                      onClick={() => setNotice(
                        `${book.title}: Add your PDF or book link to open the actual content.`
                      )}
                    >
                      Open book <ChevronRight size={16}/>
                    </button>
                  </article>
                ))}
            </section>
          </>}

          {/* PLANNERS */}
          {active === 'Planners' && <>
            <PageTitle
              title="Study Planners"
              subtitle={`Organise your ${exam} Mathematics preparation.`}
            />

            <div className="section-heading">
              <div>
                <h2>Planning Workspace</h2>
                <p>Create and manage your study targets.</p>
              </div>
            </div>

            <section className="chapter-grid">
              {planners.map(plan => (
                <article className="chapter-card" key={plan.title}>
                  <div className="chapter-top">
                    <div className="chapter-symbol">
                      <CalendarDays size={19}/>
                    </div>
                    <span>{plan.tag}</span>
                  </div>

                  <h3>{plan.title}</h3>
                  <p>{plan.detail}</p>

                  <button onClick={() => go(plan.title)}>
                    Open planner <ChevronRight size={16}/>
                  </button>
                </article>
              ))}
            </section>
          </>}

          {/* INDIVIDUAL PLANNER */}
          {planners.some(p => p.title === active) && <>
            <PageTitle
              title={active}
              subtitle="Add your study tasks and track your preparation."
            />

            <div className="settings-card planner-entry">
              <div className="setting-icon"><CalendarDays/></div>
              <div>
                <h3>Add Study Task</h3>
                <p>Enter a topic or task for your study plan.</p>
                <div className="search-box planner-input">
                  <input
                    value={newTask}
                    onChange={e => setNewTask(e.target.value)}
                    placeholder="Example: Complete Functions exercise"
                    onKeyDown={e => e.key === 'Enter' && addPlannerTask()}
                  />
                  <button className="primary-button" onClick={addPlannerTask}>
                    Add Task
                  </button>
                </div>
              </div>
            </div>

            <div className="section-heading">
              <div>
                <h2>My Tasks</h2>
                <p>{(plannerTasks[active] || []).length} tasks added</p>
              </div>
            </div>

            <div className="chapter-list">
              {(plannerTasks[active] || []).map((task, i) => (
                <div className="settings-card" key={`${task}-${i}`}>
                  <CheckCircle2 size={20}/>
                  <div><strong>{task}</strong></div>
                  <button
                    className="secondary-button"
                    onClick={() => setPlannerTasks(prev => ({
                      ...prev,
                      [active]: prev[active].filter((_, index) => index !== i)
                    }))}
                  >
                    Remove
                  </button>
                </div>
              ))}

              {(plannerTasks[active] || []).length === 0 &&
                <p className="empty-state">No tasks added yet. Add your first study task above.</p>
              }
            </div>
          </>}

          {/* PRACTICE */}
          {active === 'Practice' && <>
            <PageTitle
              title={selectedChapter}
              subtitle={`${exam} · Mathematics · Practice questions`}
            />

            <div className="practice-layout">
              <section className="question-panel">
                <div className="question-meta">
                  <span>QUESTION {questionIndex + 1} OF {sampleQuestions.length}</span>
                  <span><Clock3 size={15}/> Practice mode</span>
                </div>

                <div className="progress-track">
                  <div style={{
                    width: `${((questionIndex + 1) / sampleQuestions.length) * 100}%`
                  }}/>
                </div>

                <h2 className="question-text">{currentQuestion.q}</h2>

                <div className="options-list">
                  {currentQuestion.options.map((opt, i) => {
                    const isCorrect = submitted && i === currentQuestion.answer;
                    const isWrong = submitted &&
                      selected[questionIndex] === i &&
                      i !== currentQuestion.answer;

                    return (
                      <button
                        key={i}
                        onClick={() => answerQuestion(i)}
                        className={`option ${
                          selected[questionIndex] === i ? 'selected' : ''
                        } ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`}
                      >
                        <span className="option-letter">
                          {String.fromCharCode(65 + i)}
                        </span>
                        {opt}
                        {isCorrect && <CheckCircle2 size={18}/>}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className="explanation">
                    <strong>
                      {selected[questionIndex] === currentQuestion.answer
                        ? 'Correct answer!' : 'Solution'}
                    </strong>
                    <p>{currentQuestion.explanation}</p>
                  </div>
                )}

                <div className="question-footer">
                  <button
                    className="secondary-button"
                    disabled={questionIndex === 0}
                    onClick={() => {
                      setQuestionIndex(i => i - 1);
                      setSubmitted(false);
                    }}
                  >
                    Previous
                  </button>

                  {!submitted
                    ? <button
                        className="primary-button"
                        disabled={selected[questionIndex] === undefined}
                        onClick={() => setSubmitted(true)}
                      >
                        Check answer
                      </button>
                    : questionIndex < sampleQuestions.length - 1
                      ? <button
                          className="primary-button"
                          onClick={() => {
                            setQuestionIndex(i => i + 1);
                            setSubmitted(false);
                          }}
                        >
                          Next question <ChevronRight size={16}/>
                        </button>
                      : <button
                          className="primary-button"
                          onClick={() => go('My Results')}
                        >
                          Finish practice
                        </button>
                  }
                </div>
              </section>

              <aside className="question-side">
                <strong>Question navigator</strong>
                <p>Choose a question to visit.</p>
                <div className="question-numbers">
                  {sampleQuestions.map((q, i) => (
                    <button
                      key={i}
                      className={`${
                        i === questionIndex ? 'current' : ''
                      } ${selected[i] !== undefined ? 'answered' : ''}`}
                      onClick={() => {
                        setQuestionIndex(i);
                        setSubmitted(false);
                      }}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <div className="legend">
                  <span/> Answered <span className="legend-current"/> Current
                </div>
              </aside>
            </div>
          </>}

          {/* PRACTICE TESTS */}
          {active === 'Practice Tests' && <>
            <PageTitle
              title="Practice Tests"
              subtitle="Build confidence with timed exam-style practice."
            />

            <div className="test-grid">
              <div className="test-card featured-test">
                <div className="test-badge">RECOMMENDED</div>
                <div className="test-illustration">
                  <ClipboardList size={34}/>
                </div>
                <h2>Mathematics Quick Test</h2>
                <p>A short practice set to check your understanding of core concepts.</p>
                <div className="test-details">
                  <span><FileText size={15}/> 3 Questions</span>
                  <span><Clock3 size={15}/> 10 Minutes</span>
                </div>
                <button
                  className="primary-button"
                  onClick={() => startPractice('Quick Test')}
                >
                  Start test <ChevronRight size={16}/>
                </button>
              </div>

              <div className="test-card">
                <div className="test-illustration purple-illustration">
                  <Target size={34}/>
                </div>
                <h2>Chapter-wise Test</h2>
                <p>Test yourself on a chapter you have completed.</p>
                <div className="test-details">
                  <span><FileText size={15}/> Chapter based</span>
                  <span><Clock3 size={15}/> Flexible</span>
                </div>
                <button
                  className="secondary-button"
                  onClick={() => go('Question Bank')}
                >
                  Choose chapter <ChevronRight size={16}/>
                </button>
              </div>
            </div>
          </>}

          {/* RESULTS */}
          {active === 'My Results' && <>
            <PageTitle
              title="My Results"
              subtitle="Review your practice performance."
            />

            <div className="result-summary">
              <div>
                <span>Latest practice score</span>
                <strong>{score}/{sampleQuestions.length}</strong>
                <small>Based on your current practice session</small>
              </div>
              <div className="score-ring">
                <span>{Math.round(score / sampleQuestions.length * 100)}%</span>
              </div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Learning overview</h2>
                <p>Your demo activity summary.</p>
              </div>
            </div>

            <div className="stats-grid">
              <Stat icon={BookOpen} label="Questions attempted" value="248" note="Across all chapters" color="blue"/>
              <Stat icon={Target} label="Overall accuracy" value="76%" note="Based on demo data" color="green"/>
            </div>
          </>}

          {/* SETTINGS */}
          {active === 'Settings' && <>
            <PageTitle
              title="Settings"
              subtitle="Manage your learning preferences."
            />

            <div className="settings-card">
              <div className="avatar large-avatar">PS</div>
              <div>
                <h2>Student profile</h2>
                <p>Welcome to Praveen Sir Maths Academy.</p>
                <span className="muted-pill">Demo account</span>
              </div>
            </div>

            <div className="settings-card">
              <div className="setting-icon"><GraduationCap/></div>
              <div>
                <h3>Preferred exam</h3>
                <p>Choose the syllabus you want to prepare for.</p>
                <select
                  value={exam}
                  onChange={e => setExam(e.target.value)}
                >
                  {exams.map(e => <option key={e}>{e}</option>)}
                </select>
              </div>
            </div>
          </>}

          <footer>
            © 2026 Praveen Sir Maths Academy
            <span>Learn · Practise · Achieve</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value, note, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icon size={20}/></div>
      <div className="stat-label">{label}</div>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function PageTitle({ title, subtitle }) {
  return (
    <div className="page-title">
      <div className="eyebrow">MATHEMATICS LEARNING</div>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  );
}

function ChapterCard({ chapter, onStart }) {
  return (
    <article className="chapter-card">
      <div className="chapter-top">
        <div className="chapter-symbol"><Calculator size={19}/></div>
        <span>{chapter.tag}</span>
      </div>
      <h3>{chapter.name}</h3>
      <p>{chapter.questions} questions available</p>
      <div className="chapter-progress">
        <div>
          <span>Your progress</span>
          <strong>{chapter.progress}%</strong>
        </div>
        <div className="progress-track">
          <div style={{ width: `${chapter.progress}%` }}/>
        </div>
      </div>
      <button onClick={onStart}>
        Practice now <ChevronRight size={16}/>
      </button>
    </article>
  );
}

export default App;
