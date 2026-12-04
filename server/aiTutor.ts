import OpenAI from 'openai';

export interface AiAssistInput {
  mode: 'doubt' | 'math-steps' | 'generate-quiz' | 'revision-plan' | 'vocabulary';
  prompt: string;
  language?: 'bilingual' | 'hindi' | 'english';
  classLevel?: string;
  subject?: string;
  weakTopics?: string[];
}

function solveSimpleMathExpression(input: string): string[] | null {
  const cleaned = input.replace(/\s+/g, '');
  // Quadratic: ax^2+bx+c=0
  const quadMatch = input.match(/([+-]?\d*)x\^?2\s*([+-]\s*\d*)x\s*([+-]\s*\d+)\s*=\s*0/i);
  if (quadMatch) {
    const a = quadMatch[1] === '' || quadMatch[1] === '+' ? 1 : quadMatch[1] === '-' ? -1 : Number(quadMatch[1]);
    const bStr = quadMatch[2].replace(/\s+/g, '');
    const b = bStr === '+' ? 1 : bStr === '-' ? -1 : Number(bStr);
    const c = Number(quadMatch[3].replace(/\s+/g, ''));
    if (!Number.isNaN(a) && !Number.isNaN(b) && !Number.isNaN(c) && a !== 0) {
      const D = b * b - 4 * a * c;
      const steps = [
        `Step 1 (Compare with ax² + bx + c = 0): Here a = ${a}, b = ${b}, c = ${c}.`,
        `Step 2 (Compute Discriminant D = b² - 4ac): D = (${b})² - 4(${a})(${c}) = ${b * b} - ${4 * a * c} = ${D}.`,
      ];
      if (D > 0) {
        const sqrtD = Math.sqrt(D);
        const r1 = ((-b + sqrtD) / (2 * a)).toFixed(2).replace(/\.00$/, '');
        const r2 = ((-b - sqrtD) / (2 * a)).toFixed(2).replace(/\.00$/, '');
        steps.push(`Step 3 (Nature of Roots): Since D > 0, there are 2 distinct real roots.`);
        steps.push(`Step 4 (Apply x = (-b ± √D) / 2a): x₁ = ${r1}, x₂ = ${r2}.`);
      } else if (D === 0) {
        const r = (-b / (2 * a)).toFixed(2).replace(/\.00$/, '');
        steps.push(`Step 3 (Nature of Roots): Since D = 0, both roots are real and equal.`);
        steps.push(`Step 4: x = -b / (2a) = ${r}.`);
      } else {
        steps.push(`Step 3 (Nature of Roots): Since D < 0, there are no real roots (roots are complex conjugates).`);
      }
      return steps;
    }
  }

  // Linear: ax+b=c
  const linMatch = cleaned.match(/^([+-]?\d*)x([+-]\d+)=([+-]?\d+)$/i);
  if (linMatch) {
    const a = linMatch[1] === '' || linMatch[1] === '+' ? 1 : linMatch[1] === '-' ? -1 : Number(linMatch[1]);
    const b = Number(linMatch[2]);
    const c = Number(linMatch[3]);
    if (a !== 0) {
      const rhs = c - b;
      const x = (rhs / a).toFixed(3).replace(/\.?0+$/, '');
      return [
        `Step 1 (Understand the Balance): Keep x alone on Left Hand Side (LHS).`,
        `Step 2 (Transpose ${b >= 0 ? `+${b}` : b} to RHS): ${a}x = ${c} - (${b}) = ${rhs}.`,
        `Step 3 (Divide both sides by ${a}): x = ${rhs} / ${a} = ${x}.`,
        `Check: Substitute x = ${x} back into LHS to confirm LHS = RHS.`,
      ];
    }
  }

  // Percentage: X% of Y
  const pctMatch = input.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
  if (pctMatch) {
    const p = Number(pctMatch[1]);
    const y = Number(pctMatch[2]);
    const val = (p * y) / 100;
    return [
      `Step 1 (Meaning of %): ${p}% means ${p} out of 100, i.e. (${p} / 100).`,
      `Step 2 (Mental Flip Trick): Remember a% of b = b% of a!`,
      `Step 3 (Multiply & Divide by 100): (${p} × ${y}) / 100 = ${p * y} / 100 = ${val}.`,
    ];
  }

  return null;
}

export async function runAiLearningAssistant(input: AiAssistInput) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const lang = input.language || 'bilingual';
  const cls = input.classLevel || 'Class 10';
  const subj = input.subject || 'Mathematics / Science';

  if (apiKey) {
    try {
      const client = new OpenAI({ apiKey });
      const completion = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content:
              'You are VIDYAVERSE AI Tutor for Indian school students (Classes 1-12, CBSE & BSEB). Explain concepts clearly step-by-step in simple English + Hindi (Hinglish/Hindi). Never give bare answers without explaining WHY each step works. Return JSON with fields: title, conceptExplanationEnglish, conceptExplanationHindi, steps (string[]), practicePrompt, followUpTip, generatedQuiz (array of {q, options, answer, explanation} when mode=generate-quiz).',
          },
          {
            role: 'user',
            content: `Mode: ${input.mode}\nClass: ${cls}\nSubject: ${subj}\nLanguage: ${lang}\nWeak Topics: ${(input.weakTopics || []).join(', ')}\nQuestion/Topic: ${input.prompt}`,
          },
        ],
        response_format: { type: 'json_object' },
      });
      const raw = completion.choices[0]?.message?.content;
      if (raw) {
        return { source: 'openai', ...JSON.parse(raw) };
      }
    } catch {
      // Fall back cleanly to built-in bilingual pedagogical engine
    }
  }

  // Built-in Pedagogical Engine (works offline 100% reliably)
  const topic = input.prompt.trim() || `${subj} Core Concept`;
  const mathSteps = solveSimpleMathExpression(topic);

  if (input.mode === 'math-steps' || mathSteps) {
    const steps = mathSteps || [
      `Step 1 (Identify Given & Unknown): Read "${topic}" carefully and list what quantities are given vs asked.`,
      `Step 2 (Draw / Visualize First): Sketch a quick diagram, number line, or equation balance before applying any formula.`,
      `Step 3 (Choose Core Principle): Apply the fundamental rule (e.g., Pythagoras, Discriminant D = b² - 4ac, Ratio invariance, or BODMAS).`,
      `Step 4 (Verify Units & Sanity Check): Re-plug your result into the original question to confirm it satisfies every condition.`,
    ];
    return {
      source: 'built-in-tutor',
      title: `Step-by-Step Math Guidance: ${topic}`,
      conceptExplanationEnglish:
        'Instead of jumping straight to a final number, break the problem into Given → Visual Model → Principle → Verification.',
      conceptExplanationHindi:
        'सीधे उत्तर रटने के बजाय हर प्रश्न को 4 चरणों में हल करें: दिया गया मान → चित्र/मॉडल → मूल नियम → उत्तर की जाँच।',
      steps,
      practicePrompt: `Try solving a similar question on your own without looking: change one number in "${topic}" and test your steps!`,
      followUpTip: 'Tip: Check units and signs (+ / -) at every transposition step.',
    };
  }

  if (input.mode === 'generate-quiz') {
    return {
      source: 'built-in-tutor',
      title: `AI Generated Practice Quiz — ${subj} (${cls})`,
      conceptExplanationEnglish: `Here is a 3-question concept-check quiz on "${topic}" designed to test understanding rather than rote memorization.`,
      conceptExplanationHindi: `"${topic}" विषय पर आपकी समझ जाँचने के लिए 3 कॉन्सेप्ट-आधारित प्रश्न नीचे दिए गए हैं:`,
      steps: [
        'Attempt all 3 questions mentally before revealing the answers.',
        'Read the WHY explanation for any question you miss.',
      ],
      generatedQuiz: [
        {
          q: `Which approach builds the strongest foundation for "${topic}" in ${cls}?`,
          options: [
            'Understanding the core definition, visual intuition & derivation first',
            'Memorizing shortcuts without knowing when they fail',
            'Skipping solved textbook examples',
            'Only reading answers one day before exam',
          ],
          answer: 'Understanding the core definition, visual intuition & derivation first',
          explanation: 'Concept clarity prevents mistakes on twisted NCERT/BSEB competency & PYQ questions.',
        },
        {
          q: `While revising "${topic}" (${subj}), what should you check after solving a problem?`,
          options: [
            'Boundary cases, units, and alternative verification methods',
            'Nothing — move on immediately without checking',
            'Only match the final page number',
            'Ignore negative signs and units',
          ],
          answer: 'Boundary cases, units, and alternative verification methods',
          explanation: 'Sanity checking catches 80% of avoidable exam errors.',
        },
        {
          q: `How do "${topic}" questions commonly appear in CBSE & BSEB board exams?`,
          options: [
            'Mix of 1-mark conceptual MCQs, 2-mark reasoning, and 5-mark application problems',
            'Only single-word definitions with no reasoning',
            'Questions unrelated to NCERT/BSEB syllabus',
            'Pure guessing rounds',
          ],
          answer: 'Mix of 1-mark conceptual MCQs, 2-mark reasoning, and 5-mark application problems',
          explanation: 'Practicing both MCQs and structured step-by-step proofs prepares you for full marks.',
        },
      ],
      practicePrompt: 'Complete the quiz below to test your grasp!',
      followUpTip: 'Ask a follow-up doubt if any step feels unclear.',
    };
  }

  if (input.mode === 'vocabulary') {
    const words = [
      { word: 'Perspicacious', hindi: 'तीक्ष्ण बुद्धि वाला / सूक्ष्मदर्शी', meaning: 'Having keen mental insight and understanding', example: 'A perspicacious student notices the hidden pattern in the math puzzle.' },
      { word: 'Ubiquitous', hindi: 'सर्वव्यापी (हर जगह मौजूद)', meaning: 'Present or found everywhere', example: 'Digital payments via UPI have become ubiquitous across India.' },
      { word: 'Resilient', hindi: 'लचीला / कठिनाई से उबरने वाला', meaning: 'Able to recover quickly from difficulties', example: 'Resilient learners treat mistakes as stepping stones to mastery.' },
      { word: 'Pragmatic', hindi: 'व्यावहारिक', meaning: 'Dealing with things sensibly and realistically', example: 'Follow a pragmatic daily study timetable.' },
    ];
    return {
      source: 'built-in-tutor',
      title: `Daily Bilingual Vocabulary Builder (${topic})`,
      conceptExplanationEnglish: 'Master 4 high-impact academic & competitive exam words with Hindi meanings and contextual usage.',
      conceptExplanationHindi: 'प्रतियोगी परीक्षाओं व बोर्ड लेखन के लिए आज के 4 महत्वपूर्ण शब्द (अर्थ + वाक्य प्रयोग):',
      steps: words.map((w) => `${w.word} (${w.hindi}): ${w.meaning}. Ex: "${w.example}"`),
      practicePrompt: 'Write one original sentence using any 2 words above and send it to your English teacher!',
      followUpTip: 'Pair every new English word with its Hindi equivalent for faster memory recall.',
    };
  }

  if (input.mode === 'revision-plan') {
    const weakList = input.weakTopics && input.weakTopics.length > 0 ? input.weakTopics : ['Pending Chapters', 'Previous Year Questions', 'Formula Proofs'];
    return {
      source: 'built-in-tutor',
      title: `Personalized Revision Blueprint (${cls})`,
      conceptExplanationEnglish: `Based on your active progress and upcoming assessments, prioritize: ${weakList.join(', ')}.`,
      conceptExplanationHindi: `आपकी वर्तमान प्रगति के अनुसार, आज इन विषयों पर ध्यान दें: ${weakList.join(', ')}।`,
      steps: [
        `Block 1 (25 min — Concept Repair): Re-read chapter notes for ${weakList[0]} and write 3 key formulas from memory.`,
        `Block 2 (30 min — Active PYQ Practice): Solve 5 NCERT/BSEB PYQs without looking at solutions.`,
        `Block 3 (15 min — Error Notebook): Note down every silly mistake or sign slip and re-solve once.`,
      ],
      practicePrompt: 'Mark each completed topic in your Study Planner once finished!',
      followUpTip: 'Short focused 25-minute Pomodoro blocks beat passive 3-hour reading.',
    };
  }

  // Default: Doubt Assistant (Bilingual)
  return {
    source: 'built-in-tutor',
    title: `Concept Mentor: ${topic}`,
    conceptExplanationEnglish: `Let's understand "${topic}" (${subj}, ${cls}) from first principles so you can solve any variation confidently:`,
    conceptExplanationHindi: `आइए "${topic}" (${subj}, ${cls}) को आसान हिंदी और अंग्रेज़ी में जड़ से समझते हैं ताकि आप कोई भी सवाल हल कर सकें:`,
    steps: [
      `1. What It Means (मूल अर्थ): Start with the core definition of "${topic}" and ask WHY this rule exists in ${subj}.`,
      `2. Visual / Real-Life Picture (व्यावहारिक उदाहरण): Connect it to an everyday example (balance scales for equations, rays for mirrors, timelines for history).`,
      `3. Key Method / Formula (मुख्य नियम): Write down the governing relation carefully and note when it applies vs edge cases.`,
      `4. Self-Test Check (स्व-परीक्षण): Try 2 NCERT/BSEB exercises on "${topic}" and explain each step aloud in your own words.`,
    ],
    practicePrompt: `Try explaining "${topic}" in 2 simple lines—if anything still feels confusing, type the exact equation or question below!`,
    followUpTip: 'Need step-by-step math solving? Switch mode to "Step-by-Step Math Solver" and enter your equation (e.g., x^2 - 5x + 6 = 0 or 3x + 7 = 22).',
  };
}
