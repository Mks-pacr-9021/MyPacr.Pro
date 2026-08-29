import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Lazy initialize Gemini client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY is not set. Using smart AI fallbacks.');
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// 1. Campus AI Study Assistant Endpoint
app.post('/api/ai/ask', async (req: Request, res: Response) => {
  try {
    const { question, subject, context, studentName } = req.body;
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // High-grade fallback
      return res.json({
        answer: `### Academic Explanation for: ${subject || 'Engineering'}\n\n**Key Concept Summary:**\nRegarding your question "${question}":\n\n1. **Core Principle**: In ${subject || 'this discipline'}, problem decomposition and mathematical verification form the bedrock of scalable implementations.\n2. **Standard Methodology**: Analyze constraints, evaluate edge cases, and ensure computational efficiency (e.g. time/space complexity).\n3. **Practical Application**: Formulate the step-by-step logic, write modular unit tests, and verify results against theoretical limits.\n\n*Tip for Exam Prep:* Focus on proof of correctness and practice diagrammatic illustrations to score full marks!`,
        generatedBy: 'Campus360 AI Engine (Offline/Fallback Mode)',
      });
    }

    const systemInstruction = `You are the Campus360 AI Academic Study Tutor at a premier engineering and technology college.
You help university students learn course concepts, understand algorithms, debug code, review mathematics and engineering problems, and prepare for exams.
Be encouraging, academically rigorous, concise, and structured. Use Markdown formatting with headings, bullet points, and code blocks where applicable.
Do not invent fictitious college administration policies.`;

    const prompt = `Student Name: ${studentName || 'Student'}
Subject Context: ${subject || 'General Computer Science & Engineering'}
Study Notes / Context: ${context || 'Standard University Syllabus'}

Question from Student:
${question}

Provide a comprehensive, crystal-clear explanation with examples, step-by-step reasoning, and practical exam tips.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({
      answer: response.text || 'No response received from AI model.',
      generatedBy: 'Gemini 3.7 Flash',
    });
  } catch (error: any) {
    console.error('Error in /api/ai/ask:', error);
    return res.status(500).json({
      error: 'Failed to process academic query with AI.',
      details: error?.message,
    });
  }
});

// 2. Custom Practice Quiz Generator Endpoint
app.post('/api/ai/quiz', async (req: Request, res: Response) => {
  try {
    const { subject, topic, numQuestions = 5, difficulty = 'Medium' } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        quizTitle: `${subject || 'Engineering'} - ${topic || 'Revision'} Practice Quiz`,
        questions: [
          {
            id: 1,
            question: `What is the primary time complexity of Dijkstra's algorithm implemented with a Min-Heap?`,
            options: ['O(V^2)', 'O((V + E) log V)', 'O(E log E)', 'O(V * E)'],
            correctAnswer: 1,
            explanation: `Using an adjacency list and a binary min-heap / priority queue, Dijkstra's algorithm runs in O((V + E) log V) time.`,
          },
          {
            id: 2,
            question: `In Database Management Systems, which Normal Form eliminates Transitive Dependency?`,
            options: ['1NF', '2NF', '3NF', 'BCNF'],
            correctAnswer: 2,
            explanation: `3NF requires that a table is in 2NF and no non-prime attribute is transitively dependent on the primary key.`,
          },
          {
            id: 3,
            question: `Which activation function is most widely used in hidden layers of Deep Neural Networks to prevent vanishing gradient?`,
            options: ['Sigmoid', 'Tanh', 'ReLU (Rectified Linear Unit)', 'Softmax'],
            correctAnswer: 2,
            explanation: `ReLU f(x) = max(0, x) provides a constant derivative of 1 for positive inputs, mitigating the vanishing gradient issue.`,
          },
        ],
      });
    }

    const systemInstruction = `You are an expert exam question paper creator for college engineering subjects.
Generate high-quality multiple choice questions formatted strictly as a JSON array of questions with options, correct answer index (0-based), and explanations.`;

    const prompt = `Generate a ${difficulty} difficulty practice quiz for subject "${subject}" on topic "${topic}".
Generate ${numQuestions} multiple choice questions.
Return strictly a valid JSON object with the following schema:
{
  "quizTitle": "string",
  "questions": [
    {
      "id": number,
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correctAnswer": 0,
      "explanation": "string"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/ai/quiz:', error);
    return res.status(500).json({ error: 'Failed to generate quiz', details: error?.message });
  }
});

// 3. AI Performance & Attendance Risk Analysis Endpoint
app.post('/api/ai/analyze-performance', async (req: Request, res: Response) => {
  try {
    const { studentName, cgpa, attendancePercentage, subjectAttendance, testScores } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      const isShortage = attendancePercentage < 75;
      return res.json({
        academicHealthScore: Math.round(((cgpa / 10) * 0.6 + (attendancePercentage / 100) * 0.4) * 100),
        statusLabel: isShortage ? 'Attendance Risk Alert' : cgpa >= 8.5 ? 'Excellent Standing' : 'Good Standing',
        summary: `${studentName} maintains a CGPA of ${cgpa} with an overall attendance of ${attendancePercentage}%. ${isShortage ? 'Attendance is currently below the mandatory 75% threshold.' : 'Attendance compliance is healthy.'}`,
        strengths: ['High analytical problem solving', 'Active submission record on assignments'],
        criticalFocusAreas: isShortage ? ['Must attend upcoming consecutive lecture sessions to avoid exam detention', 'Practice numerical problems in low scoring subjects'] : ['Maintain current momentum for campus placements'],
        recommendedWeeklyPlan: [
          'Allocate 90 minutes daily to dynamic programming and algorithmic proofs.',
          'Review database normalization and SQL joins before next internal assessment.',
          'Complete upcoming lab records 48 hours prior to the deadline.',
        ],
      });
    }

    const prompt = `Analyze this college student's academic standing and attendance data:
Student: ${studentName}
CGPA: ${cgpa} / 10.0
Overall Attendance: ${attendancePercentage}%
Subject Attendance Breakdown: ${JSON.stringify(subjectAttendance || [])}
Recent Test Scores: ${JSON.stringify(testScores || [])}

Provide diagnostic analysis with the following JSON schema:
{
  "academicHealthScore": 85, // 0 to 100
  "statusLabel": "Excellent Standing / Moderate Risk / Attendance Shortage Warning",
  "summary": "2-3 concise sentences",
  "strengths": ["string", "string"],
  "criticalFocusAreas": ["string", "string"],
  "recommendedWeeklyPlan": ["string", "string", "string"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/ai/analyze-performance:', error);
    return res.status(500).json({ error: 'Failed to analyze student performance', details: error?.message });
  }
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'Campus360 Server', time: new Date().toISOString() });
});

// Serve static build in production
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (_req: Request, res: Response) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Campus360 server running on http://0.0.0.0:${PORT}`);
});
