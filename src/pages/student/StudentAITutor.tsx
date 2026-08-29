import React, { useState, useEffect } from 'react';
import { db } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Subject } from '../../types';
import { aiService, QuizQuestion } from '../../services/aiService';
import {
  Sparkles,
  BookOpen,
  Send,
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Lightbulb,
} from 'lucide-react';

export const StudentAITutor: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'tutor' | 'quiz' | 'planner'>('tutor');
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Tutor Chat
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: "Hello! I'm your AI Academic Mentor & Study Partner. Which concept, algorithm, or syllabus topic would you like to explore today?",
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Quiz Generator
  const [quizSubject, setQuizSubject] = useState('Data Structures & Algorithms');
  const [quizTopic, setQuizTopic] = useState('Dynamic Programming & Graph Algorithms');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  // Study Planner
  const [plannerAdvice, setPlannerAdvice] = useState<string | null>(null);
  const [isGeneratingPlanner, setIsGeneratingPlanner] = useState(false);

  useEffect(() => {
    setSubjects(db.getSubjects());
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isAiLoading) return;

    const userMsg = inputText.trim();
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setInputText('');
    setIsAiLoading(true);

    try {
      const student = user?.studentDetails || db.getStudents()[0];
      const context = `Student: ${student.fullName}, Dept: ${student.departmentName}, Sem: ${student.semester}`;
      const response = await aiService.askQuestion({ question: userMsg, context, studentName: student.fullName });
      const answerText = typeof response === 'string' ? response : (response.answer || 'Response generated successfully.');
      setMessages((prev) => [...prev, { sender: 'ai', text: answerText }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'I am currently processing academic models. Try asking another concept question or generating a practice quiz!',
        },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    setIsGeneratingQuiz(true);
    setQuizSubmitted(false);
    setQuizAnswers({});
    try {
      const qz = await aiService.generateQuiz({ subject: quizSubject, topic: quizTopic, numQuestions: 5 });
      setQuizQuestions(qz.questions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSelectOption = (qIdx: number, oIdx: number) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
  };

  const handleGeneratePlanner = async () => {
    setIsGeneratingPlanner(true);
    try {
      const student = user?.studentDetails || db.getStudents()[0];
      const analysis = await aiService.analyzeStudentPerformance({
        studentName: student.fullName,
        cgpa: student.cgpa || 8.5,
        attendancePercentage: student.attendancePercentage || 88,
      });
      const formattedAdvice = `### ${analysis.statusLabel} (Score: ${analysis.academicHealthScore}/100)\n\n${analysis.summary}\n\n**Key Strengths:**\n${analysis.strengths.map((s) => `• ${s}`).join('\n')}\n\n**Focus Areas:**\n${analysis.criticalFocusAreas.map((a) => `• ${a}`).join('\n')}\n\n**Recommended Weekly Strategy:**\n${analysis.recommendedWeeklyPlan.map((p) => `• ${p}`).join('\n')}`;
      setPlannerAdvice(formattedAdvice);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPlanner(false);
    }
  };

  const quizScore = quizQuestions.reduce((acc, q, idx) => {
    return quizAnswers[idx] === q.correctAnswer ? acc + 1 : acc;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-purple-200 mb-2 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            AI Academic Copilot & Revision Engine
          </div>
          <h1 className="text-xl sm:text-2xl font-black">
            Campus360 AI Tutor & Exam Prep Studio
          </h1>
          <p className="text-xs text-purple-200 mt-0.5">
            Clarify syllabus doubts, generate self-assessment MCQ quizzes, and build tailored exam study plans.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('tutor')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'tutor'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-purple-100'
            }`}
          >
            Concept Tutor
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'quiz'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-purple-100'
            }`}
          >
            Practice Quizzes
          </button>
          <button
            onClick={() => setActiveTab('planner')}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'planner'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-purple-100'
            }`}
          >
            Exam Planner
          </button>
        </div>
      </div>

      {/* View 1: Concept Tutor Chat */}
      {activeTab === 'tutor' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col h-[580px] overflow-hidden">
          {/* Quick Prompts */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-[11px]">
            <span className="font-bold text-slate-500 shrink-0 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              Try Asking:
            </span>
            <button
              onClick={() => setInputText('Explain B-Trees vs B+ Trees indexing in databases with diagrammatic explanation')}
              className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              B-Trees vs B+ Trees
            </button>
            <button
              onClick={() => setInputText('Explain the Dining Philosophers deadlock prevention in OS')}
              className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              Dining Philosophers Problem
            </button>
            <button
              onClick={() => setInputText('Step by step Dijkstra algorithm example with a 5-node graph')}
              className="px-2.5 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              Dijkstra Shortest Path
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`p-3.5 rounded-2xl max-w-xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-none whitespace-pre-wrap'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {isAiLoading && (
              <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400">
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>AI Tutor is formulating your comprehensive explanation...</span>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask any syllabus concept, numerical problem, or revision question..."
              className="flex-1 text-xs px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
            />
            <button
              type="submit"
              disabled={isAiLoading || !inputText.trim()}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
            >
              <Send className="w-4 h-4" />
              Ask
            </button>
          </form>
        </div>
      )}

      {/* View 2: Practice Quiz Generator */}
      {activeTab === 'quiz' && (
        <div className="space-y-6">
          <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1">Subject</label>
              <select
                value={quizSubject}
                onChange={(e) => setQuizSubject(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                <option value="Database Management Systems">Database Management Systems</option>
                <option value="Operating Systems">Operating Systems</option>
                <option value="Computer Networks">Computer Networks</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Topic / Unit</label>
              <input
                type="text"
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                placeholder="e.g. Virtual Memory, Deadlocks, SQL Indexing"
                className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>

            <button
              onClick={handleGenerateQuiz}
              disabled={isGeneratingQuiz}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              {isGeneratingQuiz ? 'Generating Questions...' : 'Generate 5 MCQ Quiz'}
            </button>
          </div>

          {quizQuestions.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Practice Assessment: {quizSubject} ({quizTopic})
                </h3>
                {quizSubmitted && (
                  <span className="text-xs font-black px-3 py-1 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                    Your Score: {quizScore} / {quizQuestions.length} ({Math.round((quizScore / quizQuestions.length) * 100)}%)
                  </span>
                )}
              </div>

              <div className="space-y-6">
                {quizQuestions.map((q, qIdx) => {
                  const selected = quizAnswers[qIdx];
                  const isCorrect = selected === q.correctAnswer;

                  return (
                    <div key={qIdx} className="space-y-3">
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {qIdx + 1}. {q.question}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isThisSelected = selected === oIdx;
                          let btnStyle = 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';

                          if (quizSubmitted) {
                            if (oIdx === q.correctAnswer) {
                              btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-bold';
                            } else if (isThisSelected && !isCorrect) {
                              btnStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 font-bold';
                            }
                          } else if (isThisSelected) {
                            btnStyle = 'border-purple-600 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold';
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleSelectOption(qIdx, oIdx)}
                              className={`p-3 rounded-xl border text-left text-xs transition ${btnStyle}`}
                            >
                              <span className="font-mono font-bold mr-2">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-400">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
                {!quizSubmitted ? (
                  <button
                    onClick={() => setQuizSubmitted(true)}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition"
                  >
                    Submit Quiz Answers & Grade
                  </button>
                ) : (
                  <button
                    onClick={handleGenerateQuiz}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Try Another Quiz
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* View 3: Personalized Study Planner */}
      {activeTab === 'planner' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Personalized Semester Revision & Exam Strategy
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                AI synthesizes your real continuous test marks and attendance data to generate a prioritized study plan.
              </p>
            </div>

            <button
              onClick={handleGeneratePlanner}
              disabled={isGeneratingPlanner}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2 self-start sm:self-auto"
            >
              <Sparkles className="w-4 h-4" />
              {isGeneratingPlanner ? 'Synthesizing...' : 'Generate My Revision Strategy'}
            </button>
          </div>

          {plannerAdvice ? (
            <div className="p-5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
              {plannerAdvice}
            </div>
          ) : (
            <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <BrainCircuit className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Click "Generate My Revision Strategy" to receive an AI-powered diagnostic.
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Analyzes your current marks in OS, DSA, DBMS and provides a custom revision schedule.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
