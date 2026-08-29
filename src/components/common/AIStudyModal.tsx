import React, { useState } from 'react';
import { aiService, AIQuizResponse, AIPerformanceAnalysis } from '../../services/aiService';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../services/db';
import { Sparkles, X, BookOpen, Brain, CheckCircle2, HelpCircle, AlertCircle, RefreshCw, Send } from 'lucide-react';

interface AIStudyModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject?: string;
}

export const AIStudyModal: React.FC<AIStudyModalProps> = ({ isOpen, onClose, defaultSubject }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'ask' | 'quiz' | 'analysis'>('ask');

  // Ask AI State
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState(defaultSubject || 'Design & Analysis of Algorithms');
  const [answer, setAnswer] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  // Quiz State
  const [quizTopic, setQuizTopic] = useState('Dynamic Programming & Greedy Approaches');
  const [quizDifficulty, setQuizDifficulty] = useState('Medium');
  const [quizData, setQuizData] = useState<AIQuizResponse | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);

  // Performance Analysis State
  const [analysis, setAnalysis] = useState<AIPerformanceAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  if (!isOpen) return null;

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setIsAsking(true);
    try {
      const res = await aiService.askQuestion({
        question,
        subject,
        studentName: user?.fullName,
      });
      setAnswer(res.answer);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAsking(false);
    }
  };

  const handleGenerateQuiz = async () => {
    setIsGeneratingQuiz(true);
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    try {
      const res = await aiService.generateQuiz({
        subject,
        topic: quizTopic,
        difficulty: quizDifficulty,
      });
      setQuizData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const studentId = user?.studentDetails?.id || 'stu-001';
      const student = db.getStudentById(studentId);
      const summary = db.getStudentAttendanceSummary(studentId);
      const marks = db.getStudentMarks(studentId);

      const res = await aiService.analyzeStudentPerformance({
        studentName: student?.fullName || user?.fullName || 'Student',
        cgpa: student?.cgpa || 8.5,
        attendancePercentage: summary.overallPercentage,
        subjectAttendance: summary.subjects,
        testScores: marks.map((m) => ({ subject: m.test.subjectName, score: m.percentage, grade: m.grade })),
      });
      setAnalysis(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#18181b] border border-[#27272a] w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#121215] border-b border-[#27272a] p-4 sm:p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-serif italic text-white flex items-center gap-2">
                Campus360 AI Study Companion
              </h2>
              <p className="text-xs text-zinc-400">Powered by Gemini 2.5 Flash • University Syllabus Grounded</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#27272a] bg-[#09090b] px-4 pt-2">
          <button
            onClick={() => setActiveTab('ask')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition ${
              activeTab === 'ask'
                ? 'border-emerald-500 text-emerald-400 bg-[#18181b] rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Ask Academic Tutor
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition ${
              activeTab === 'quiz'
                ? 'border-emerald-500 text-emerald-400 bg-[#18181b] rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Brain className="w-4 h-4" />
            Revision Quiz
          </button>
          <button
            onClick={() => {
              setActiveTab('analysis');
              if (!analysis) handleRunAnalysis();
            }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition ${
              activeTab === 'analysis'
                ? 'border-emerald-500 text-emerald-400 bg-[#18181b] rounded-t-xl'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            AI Performance Diagnostic
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 text-zinc-200 bg-[#18181b]">
          {/* TAB 1: ASK TUTOR */}
          {activeTab === 'ask' && (
            <div className="space-y-4">
              <form onSubmit={handleAsk} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 mb-1">
                      Subject / Course
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Design & Analysis of Algorithms"
                      className="w-full text-xs px-3 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Ask any question, derivation, algorithm, or concept:
                  </label>
                  <div className="relative">
                    <textarea
                      rows={3}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="e.g., Explain the difference between greedy choice property and optimal substructure with an example."
                      className="w-full text-xs sm:text-sm p-3 bg-[#09090b] border border-[#27272a] rounded-xl text-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-hidden resize-none"
                    />
                    <button
                      type="submit"
                      disabled={isAsking || !question.trim()}
                      className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 text-zinc-950 rounded-xl text-xs font-bold hover:bg-emerald-400 transition disabled:opacity-50"
                    >
                      {isAsking ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          Thinking...
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          Ask AI
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {answer && (
                <div className="mt-4 p-4 rounded-2xl bg-[#09090b] border border-[#27272a]">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-2">
                    <Sparkles className="w-4 h-4" />
                    <span>AI Academic Explanation</span>
                  </div>
                  <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-zinc-300">
                    {answer}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: REVISION QUIZ */}
          {activeTab === 'quiz' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#09090b] rounded-2xl border border-[#27272a] flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Quiz Topic / Module
                  </label>
                  <input
                    type="text"
                    value={quizTopic}
                    onChange={(e) => setQuizTopic(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-[#18181b] border border-[#27272a] rounded-xl text-white focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={quizDifficulty}
                    onChange={(e) => setQuizDifficulty(e.target.value)}
                    className="text-xs px-3 py-2 bg-[#18181b] border border-[#27272a] rounded-xl text-white focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="Easy">Easy (Conceptual)</option>
                    <option value="Medium">Medium (Exam Level)</option>
                    <option value="Hard">Hard (Gate / Competitive)</option>
                  </select>
                </div>
                <button
                  onClick={handleGenerateQuiz}
                  disabled={isGeneratingQuiz}
                  className="px-4 py-2 bg-emerald-500 text-zinc-950 font-bold rounded-xl text-xs hover:bg-emerald-400 transition disabled:opacity-50 inline-flex items-center gap-1.5 shadow-xs"
                >
                  {isGeneratingQuiz ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Brain className="w-3.5 h-3.5" />
                      Generate Practice Quiz
                    </>
                  )}
                </button>
              </div>

              {quizData && (
                <div className="space-y-4 mt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white font-serif italic">
                      {quizData.quizTitle}
                    </h3>
                    {isQuizSubmitted && (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Score: {Object.entries(selectedAnswers).filter(([qId, ans]) => {
                          const q = quizData.questions.find((x) => x.id === Number(qId));
                          return q && q.correctAnswer === ans;
                        }).length} / {quizData.questions.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {quizData.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="p-3.5 rounded-2xl border border-[#27272a] bg-[#09090b]"
                      >
                        <p className="text-xs sm:text-sm font-semibold text-white mb-2">
                          {idx + 1}. {q.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = selectedAnswers[q.id] === optIdx;
                            const isCorrect = q.correctAnswer === optIdx;
                            let btnClasses = 'border-[#27272a] bg-[#18181b] hover:bg-[#27272a] text-zinc-300';

                            if (isQuizSubmitted) {
                              if (isCorrect) btnClasses = 'border-emerald-500 bg-emerald-500/10 text-emerald-300 font-semibold';
                              else if (isSelected && !isCorrect) btnClasses = 'border-rose-500 bg-rose-500/10 text-rose-300';
                            } else if (isSelected) {
                              btnClasses = 'border-emerald-500 bg-emerald-500/10 text-emerald-400 font-semibold';
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={isQuizSubmitted}
                                onClick={() =>
                                  setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`text-left text-xs p-2.5 rounded-xl border transition ${btnClasses}`}
                              >
                                <span className="font-mono font-bold mr-1.5 text-zinc-400">{String.fromCharCode(65 + optIdx)}.</span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isQuizSubmitted && (
                          <p className="text-[11px] text-zinc-400 mt-2 bg-[#18181b] p-2.5 rounded-xl border border-[#27272a]">
                            <strong className="text-emerald-400">Explanation:</strong> {q.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {!isQuizSubmitted && (
                    <button
                      onClick={() => setIsQuizSubmitted(true)}
                      className="w-full py-2.5 bg-emerald-500 text-zinc-950 rounded-xl text-xs font-bold hover:bg-emerald-400 transition shadow-xs"
                    >
                      Submit Quiz & Check Answers
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PERFORMANCE DIAGNOSTIC */}
          {activeTab === 'analysis' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white font-serif italic">
                    Personalized AI Academic Health Analysis
                  </h3>
                  <p className="text-xs text-zinc-400">Synthesizes attendance compliance, test marks, and CGPA</p>
                </div>
                <button
                  onClick={handleRunAnalysis}
                  disabled={isAnalyzing}
                  className="px-3 py-1.5 bg-[#09090b] hover:bg-white/5 border border-[#27272a] text-zinc-200 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isAnalyzing ? 'animate-spin' : ''}`} />
                  Re-evaluate
                </button>
              </div>

              {isAnalyzing && (
                <div className="p-8 text-center text-xs text-zinc-400">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
                  Analyzing academic indicators and attendance patterns...
                </div>
              )}

              {analysis && !isAnalyzing && (
                <div className="space-y-4">
                  {/* Score banner */}
                  <div className="p-4 rounded-2xl bg-[#09090b] border border-[#27272a] text-white flex items-center justify-between relative overflow-hidden">
                    <div>
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                        Academic Health Index
                      </span>
                      <h4 className="text-3xl font-serif italic text-white mt-0.5">{analysis.academicHealthScore} / 100</h4>
                      <p className="text-xs text-zinc-400 mt-1">{analysis.statusLabel}</p>
                    </div>
                    <div className="w-16 h-16 rounded-full border-4 border-emerald-500 bg-emerald-500/10 flex items-center justify-center font-bold text-lg text-emerald-400">
                      {analysis.academicHealthScore}%
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#09090b] rounded-2xl border border-[#27272a] text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    {analysis.summary}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 mb-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Key Strengths</span>
                      </div>
                      <ul className="text-xs space-y-1.5 text-zinc-300">
                        {analysis.strengths.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-emerald-400 font-bold">•</span>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3.5 bg-amber-500/5 border border-amber-500/20 rounded-2xl">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 mb-2">
                        <AlertCircle className="w-4 h-4" />
                        <span>Focus & Risk Prevention</span>
                      </div>
                      <ul className="text-xs space-y-1.5 text-zinc-300">
                        {analysis.criticalFocusAreas.map((f, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-amber-400 font-bold">•</span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="p-3.5 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400 mb-2">
                      <Sparkles className="w-4 h-4" />
                      <span>Recommended 7-Day Action Plan</span>
                    </div>
                    <ol className="text-xs space-y-1.5 text-zinc-300 list-decimal list-inside">
                      {analysis.recommendedWeeklyPlan.map((p, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {p}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
