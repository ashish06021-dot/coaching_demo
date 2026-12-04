export interface SeedTopic {
  title: string;
  summary: string;
  keyFormulas: string;
  studyMaterialNotes: string;
  practiceQuestions: { q: string; options: string[]; answer: string }[];
}

export interface SeedChapter {
  chapterNumber: number;
  title: string;
  learningObjectives: string;
  estimatedHours: number;
  topics: SeedTopic[];
}

export interface SeedSubjectSpec {
  board: 'CBSE' | 'BSEB';
  classLevel: string;
  stream: string;
  subjectName: string;
  code: string;
  description: string;
  chapters: SeedChapter[];
}

const makeTopics = (
  subject: string,
  chapterTitle: string,
  topicTitles: string[],
  formulas: string
): SeedTopic[] =>
  topicTitles.map((t, idx) => ({
    title: t,
    summary: `Core conceptual breakdown of ${t} in ${chapterTitle} (${subject}). Builds step-by-step understanding from basic intuition to exam-level application.`,
    keyFormulas: formulas,
    studyMaterialNotes: `Key Insights for ${t}: Focus on underlying reasoning, visual diagrams, and real-life examples before solving textbook exercises. Review solved examples carefully.`,
    practiceQuestions: [
      {
        q: `Which key concept is central to "${t}" under ${chapterTitle}?`,
        options: [
          `Conceptual foundation & application of ${t}`,
          'Unrelated memorization without reasoning',
          'Skipping foundational definitions',
          'None of the above',
        ],
        answer: `Conceptual foundation & application of ${t}`,
      },
      {
        q: `In ${subject} (${chapterTitle}), step ${idx + 1} (${t}) is best mastered by:`,
        options: [
          'Understanding definitions + solving graded examples',
          'Ignoring worked derivations',
          'Guessing answers randomly',
          'Avoiding revision notes',
        ],
        answer: 'Understanding definitions + solving graded examples',
      },
    ],
  }));

// Authentic subject blueprints across Classes 1 to 12 (CBSE/NCERT & BSEB)
export function buildFullSyllabusCatalog(): SeedSubjectSpec[] {
  const catalog: SeedSubjectSpec[] = [];

  const add = (
    board: 'CBSE' | 'BSEB',
    classLevel: string,
    stream: string,
    subjectName: string,
    code: string,
    description: string,
    chapters: [string, string, string[], string][]
  ) => {
    catalog.push({
      board,
      classLevel,
      stream,
      subjectName,
      code,
      description,
      chapters: chapters.map(([title, objectives, topics, formulas], i) => ({
        chapterNumber: i + 1,
        title,
        learningObjectives: objectives,
        estimatedHours: 5 + (i % 3) * 2,
        topics: makeTopics(subjectName, title, topics, formulas),
      })),
    });
  };

  // Classes 1 to 5 (Foundational & Preparatory)
  const primarySpecs: Record<string, [string, string, [string, string, string[], string][]][]> = {
    'Class 1': [
      ['Mathematics', 'MATH-01', [
        ['Shapes & Spatial Understanding', 'Recognize 2D/3D shapes and spatial positions', ['Inside-Outside & Top-Bottom', 'Rolling vs Sliding 3D Shapes'], 'Circle, Triangle, Square, Rectangle'],
        ['Numbers 1 to 99 & Addition/Subtraction', 'Count, compose, add and subtract within 99', ['Making 10 Bonds & Counting 1–20', 'Place Value Tens & Ones up to 99'], '10 = 6+4 = 7+3; Ten + Ones = 2-digit number'],
        ['Measurement, Time & Money', 'Compare lengths, weights, daily routine & Indian coins', ['Long-Short & Heavy-Light', 'Coins & Notes up to ₹100'], '1 Rupee = 100 Paise'],
      ]],
      ['English', 'ENG-01', [
        ['My Family & Me (Mridang)', 'Build phonics, sight words and short sentence reading', ['Alphabet Sounds & Blending', 'Introducing Yourself & Family'], 'Naming words (Nouns) & Action words (Verbs)'],
        ['Nature & Animals Stories', 'Comprehend simple rhymes and picture stories', ['Poem Recitation & Rhyming Words', 'Picture Comprehension'], 'Use of A / An / This / That'],
      ]],
      ['Hindi', 'HIN-01', [
        ['वर्णमाला एवं मात्राएँ (सारंगी)', 'स्वर, व्यंजन और मात्राओं की पहचान', ['स्वर और व्यंजन अभ्यास', 'आ, इ, ई, उ, ऊ की मात्राएँ'], 'अ–अः (स्वर), क–ज्ञ (व्यंजन)'],
        ['परिवार और मित्र कविताएँ', 'सरल शब्द और छोटे वाक्य पढ़ना', ['मीना का परिवार', 'दादा-दादी की कहानी'], 'संज्ञा पहचान एवं सरल वाक्य'],
      ]],
      ['EVS (World Around Us)', 'EVS-01', [
        ['My Body, Home & Cleanliness', 'Learn body parts, senses and healthy daily habits', ['Five Sense Organs', 'Good Hygiene & Healthy Food'], '5 Senses: Eyes, Ears, Nose, Tongue, Skin'],
        ['Plants, Animals & Seasons', 'Observe neighborhood trees, pets and weather', ['Trees, Shrubs & Herbs', 'Summer, Rainy & Winter'], 'Plants need Sun, Air, Water & Soil'],
      ]],
    ],
    'Class 2': [
      ['Mathematics', 'MATH-02', [
        ['Counting in Groups & Place Value', 'Group objects in tens and hundreds up to 1000', ['Counting in Tens', 'Expanded Form of 2 & 3-Digit Numbers'], '10 Tens = 1 Hundred'],
        ['Addition, Subtraction & Early Multiplication', 'Solve word problems mentally using number bonds', ['Regrouping Add & Subtract', 'Repeated Addition as Multiplication'], 'a × b = b added a times'],
        ['Fractions (Half/Quarter) & Patterns', 'Identify halves, quarters and geometric sequences', ['Half (1/2) & Quarter (1/4)', 'Number & Tile Patterns'], 'Half + Half = 1 Whole'],
      ]],
      ['English', 'ENG-02', [
        ['Fun with Friends & Stories', 'Read short paragraphs with fluency and answer questions', ['Pronouns & Describing Words', 'Story Sequencing'], 'Adjectives describe Nouns'],
        ['Our Environment & Poems', 'Build vocabulary and write 4-line guided descriptions', ['Opposites & Plurals', 'Simple Past & Present Actions'], 'Singular vs Plural (-s / -es)'],
      ]],
      ['Hindi', 'HIN-02', [
        ['संयुक्ताक्षर एवं शब्द निर्माण', 'मात्राओं व संयुक्त अक्षरों का शुद्ध उच्चारण', ['आधे अक्षर वाले शब्द', 'विलोम और समानार्थी शब्द'], 'क्ष, त्र, ज्ञ, श्र संयुक्ताक्षर'],
        ['कहानी और संवाद पाठ', 'पठन-बोध और छोटे अनुच्छेद लेखन', ['नीमा की दादी', 'मेरा विद्यालय'], 'एकवचन – बहुवचन नियम'],
      ]],
      ['EVS (World Around Us)', 'EVS-02', [
        ['Community Helpers & Transport', 'Identify people who help us and modes of travel', ['Doctors, Teachers & Farmers', 'Land, Water & Air Transport'], 'Safety & Traffic Light Rules'],
        ['Water, Air & Shelter', 'Understand sources of clean water and types of houses', ['Sources & Conservation of Water', 'Kutcha & Pucca Houses'], 'Save Water, Plant Trees'],
      ]],
    ],
    'Class 3': [
      ['Mathematics', 'MATH-03', [
        ['Numbers up to 10,000 & Mental Math', 'Compare 4-digit numbers and calculate mentally', ['Thousands, Hundreds, Tens, Ones', 'Mental Estimation & Rounding'], '10 Hundreds = 1,000'],
        ['Multiplication & Fair Sharing (Division)', 'Master tables 2–15 and equal-group division', ['Area Model Multiplication', 'Division as Repeated Subtraction'], 'Dividend = Divisor × Quotient + Remainder'],
        ['Fractions, Time & Perimeter', 'Read clock to 5 minutes and measure boundary length', ['Numerator & Denominator', 'Reading Analog Clock & Calendar'], 'Perimeter = Sum of all boundary sides'],
      ]],
      ['EVS', 'EVS-03', [
        ['Living Things & Adaptation', 'Explore leaves, birds, food chains and habitats', ['Parts of a Leaf & Photosynthesis Intro', 'Beaks, Claws & Nests of Birds'], 'Herbivores, Carnivores & Omnivores'],
        ['Food, Water & Local Crafts', 'Learn balanced diets, water cycle & pottery/weaving', ['Water Cycle & Rainwater Harvesting', 'Balanced Meal Plate'], 'Evaporation → Condensation → Precipitation'],
      ]],
      ['English', 'ENG-03', [
        ['Prose & Reading Comprehension', 'Read stories and infer character motives', ['Parts of Speech Overview', 'Comprehension Passages'], 'Noun, Pronoun, Verb, Adjective, Adverb'],
        ['Creative Writing & Grammar', 'Write short letters and correct tense sentences', ['Simple Tenses (Present/Past/Future)', 'Paragraph Writing'], 'Subject + Verb + Object'],
      ]],
      ['Hindi', 'HIN-03', [
        ['व्याकरण और शब्द भंडार (वीणा)', 'संज्ञा, सर्वनाम, विशेषण और लिंग पहचान', ['संज्ञा एवं सर्वनाम के भेद', 'मुहावरे एवं पर्यायवाची'], 'लिंग (पुल्लिंग/स्त्रीलिंग), वचन'],
        ['प्रेरणादायक कहानियाँ और कविता', 'भावार्थ समझना और प्रश्नों के उत्तर लिखना', ['प्रकृति और त्योहार पाठ', 'पत्र एवं अनुच्छेद लेखन'], 'शुद्ध वर्तनी अभ्यास'],
      ]],
    ],
    'Class 4': [
      ['Mathematics', 'MATH-04', [
        ['Large Numbers & Roman Numerals', 'Operate on 5–6 digit numbers and Roman symbols', ['Indian Place Value up to Lakhs', 'Roman Numerals I to C'], 'I=1, V=5, X=10, L=50, C=100'],
        ['Factors, Multiples & Fractions', 'Find HCF/LCM visually and compare equivalent fractions', ['Prime vs Composite Numbers', 'Equivalent & Like Fractions'], 'Fraction = Part / Whole'],
        ['Geometry, Perimeter & Data Handling', 'Measure angles, circles (radius/diameter) and pictographs', ['Circle Parts (Radius & Diameter)', 'Bar Graphs & Symmetry'], 'Diameter = 2 × Radius'],
      ]],
      ['EVS', 'EVS-04', [
        ['Agriculture, Markets & Rivers', 'Trace journey of food from farm to plate', ['From Farm to Mandi', 'River Journey & Clean Water'], 'Kharif & Rabi Crops'],
        ['Animal Families, Maps & Heritage', 'Read map symbols, directions and Indian monuments', ['Directions & Map Keys', 'Beekeeping & Animal Ears/Skin'], 'North, South, East, West'],
      ]],
      ['English', 'ENG-04', [
        ['Literature & Vocabulary Building', 'Analyze prose themes, idioms and prefixes/suffixes', ['Prefixes, Suffixes & Idioms', 'Continuous Tenses'], 'is/am/are + V-ing; was/were + V-ing'],
        ['Composition & Notice Writing', 'Draft formal/informal letters and dialogues', ['Prepositions & Conjunctions', 'Informal Letter Format'], 'in, on, at, between, because, although'],
      ]],
      ['Hindi', 'HIN-04', [
        ['व्याकरण: क्रिया, काल एवं कारक', 'वाक्य संरचना और काल पहचानना', ['क्रिया के भेद और काल', 'विराम चिह्न एवं उपसर्ग-प्रत्यय'], 'भूत, वर्तमान एवं भविष्यत् काल'],
        ['गद्य-पद्य एवं रचनात्मक लेखन', 'कहानी सार और संवाद लेखन', ['कविता भावार्थ', 'औपचारिक एवं अनौपचारिक पत्र'], 'अनुच्छेद संरचना'],
      ]],
    ],
    'Class 5': [
      ['Mathematics', 'MATH-05', [
        ['Numbers up to Crores & Operations', 'Master Indian & International systems and BODMAS', ['Indian vs International Place Value', 'BODMAS / Order of Operations'], '1 Million = 10 Lakhs; 1 Crore = 100 Lakhs'],
        ['Fractions, Decimals & Percentage Intro', 'Convert fractions, decimals and percentages fluently', ['Decimal Operations', 'Percentages out of 100'], 'x% = x / 100; Profit = SP - CP'],
        ['Angles, Area & Volume', 'Calculate rectangle/square area and cuboid volume', ['Types of Angles (Acute/Obtuse/Right)', 'Area vs Perimeter & Volume'], 'Area = l × b; Volume = l × b × h'],
      ]],
      ['EVS', 'EVS-05', [
        ['Super Senses, Digestion & Seeds', 'Understand human systems and seed dispersal', ['Digestive System & Taste Buds', 'Seed Germination & Dispersal'], 'Wind, Water, Animal & Explosion Dispersal'],
        ['Space, Energy & Natural Disasters', 'Explore Sunita in Space, fossil fuels and earthquake safety', ['Earthquake Preparedness', 'Renewable vs Non-Renewable Fuels'], 'Conservation of Petroleum & Coal'],
      ]],
      ['English', 'ENG-05', [
        ['Reading, Grammar & Voice Intro', 'Use active/passive concepts, modals and adverbs', ['Adverbs, Modals & Tenses', 'Unseen Passage Inference'], 'can, may, must, should + V1'],
        ['Story Writing & Report Writing', 'Write structured 150-word essays and diary entries', ['Diary Entry & Story Outline', 'Synonyms & Antonyms'], 'Title → Plot → Climax → Moral'],
      ]],
      ['Hindi', 'HIN-05', [
        ['व्याकरण: संधि परिचय एवं समास आधार', 'शब्द शुद्धीकरण और वाक्य परिवर्तन', ['सर्वनाम, विशेषण व अव्यय', 'मुहावरे, लोकोक्तियाँ व अनेक शब्दों के एक शब्द'], 'शुद्ध-अशुद्ध वाक्य सुधार'],
        ['पठित एवं अपठित बोध', 'कहानी विश्लेषण और निबंध लेखन', ['अपठित गद्यांश अभ्यास', 'निबंध एवं पत्र लेखन'], 'प्रस्तावना → विषय-विस्तार → उपसंहार'],
      ]],
    ],
  };

  for (const [cls, subjects] of Object.entries(primarySpecs)) {
    for (const board of ['CBSE', 'BSEB'] as const) {
      for (const [sub, code, chaps] of subjects) {
        add(board, cls, 'General', sub, `${board}-${code}`, `${board} Official ${cls} ${sub} Curriculum`, chaps);
      }
    }
  }

  // Classes 6 to 8 (Middle Stage)
  const middleSpecs: Record<string, [string, string, [string, string, string[], string][]][]> = {
    'Class 6': [
      ['Mathematics', 'MATH-06', [
        ['Patterns in Mathematics & Prime Time', 'Explore number sequences, primes, factors & divisibility', ['Triangular & Square Number Patterns', 'Prime Factorization, HCF & LCM'], 'HCF × LCM = a × b'],
        ['Integers, Fractions & Perimeter/Area', 'Operate on negative numbers, fractions and 2D areas', ['Number Line & Integer Rules', 'Perimeter & Area of Composite Shapes'], '(+)(-) = (-); Area(rect) = l × b'],
        ['Symmetry, Lines, Angles & Data', 'Measure angles with protractor and draw bar/pictographs', ['Angle Bisectors & Reflection Symmetry', 'Frequency Tables & Bar Graphs'], 'Straight Angle = 180°, Complete = 360°'],
      ]],
      ['Science', 'SCI-06', [
        ['Food, Materials & Separation', 'Test nutrients and separate mixtures scientifically', ['Carbohydrates, Proteins & Deficiency Diseases', 'Filtration, Decantation & Evaporation'], 'Iodine test → Starch (Blue-Black)'],
        ['Magnets, Measurement & Motion', 'Measure SI units and investigate magnetic poles', ['SI Units & Rectilinear/Circular Motion', 'Magnetic Attraction & Compass'], '1 km = 1000 m; 1 m = 100 cm'],
        ['Living Organisms, Water & Air', 'Understand habitats, states of water and atmosphere', ['Habitat Adaptation (Desert/Aquatic)', 'States of Water & Air Composition'], 'Air = 78% N₂, 21% O₂, 1% others'],
      ]],
      ['Social Science', 'SOC-06', [
        ['Early Civilizations & Indian Heritage', 'Trace Indus-Sarasvati cities and Vedic culture', ['Harappan Town Planning & Trade', 'Vedic Society, Janapadas & Buddhism'], 'Timeline: BCE and CE'],
        ['Landforms, Oceans & Continents', 'Understand Earth landforms, maps and coordinates', ['Latitudes, Longitudes & Time Zones', 'Mountains, Plateaus & Plains'], '15° Longitude = 1 Hour'],
        ['Governance, Panchayati Raj & Work', 'Learn grassroots democracy and economic sectors', ['Gram Sabha & Gram Panchayat', 'Primary, Secondary & Tertiary Activities'], '3-Tier Panchayati Raj System'],
      ]],
      ['English', 'ENG-06', [
        ['Literature & Poetry Analysis', 'Analyze prose themes, literary devices and character arcs', ['Prose Comprehension & Vocabulary', 'Simile, Metaphor & Alliteration'], 'Theme + Evidence + Tone'],
        ['Applied Grammar & Composition', 'Master tenses, determiners, active-passive basics & notices', ['Tenses & Subject-Verb Agreement', 'Formal Letter & Notice Writing'], 'Subject + Aux + Verb consistency'],
      ]],
      ['Hindi', 'HIN-06', [
        ['गद्य-पद्य साहित्य (मल्हार / किसलय)', 'कविता एवं कहानियों की व्याख्या और प्रश्नोत्तर', ['प्रमुख कविताएँ व कथाएँ', 'भावार्थ एवं संदर्भ-प्रसंग'], 'संदर्भ → प्रसंग → व्याख्या'],
        ['हिंदी व्याकरण एवं रचना', 'संधि, उपसर्ग-प्रत्यय, कारक और अनुच्छेद लेखन', ['स्वर संधि एवं कारक भेद', 'पत्र व संवाद लेखन'], 'कर्ता, कर्म, करण, संप्रदान, अपादान, संबंध, अधिकरण, संबोधन'],
      ]],
      ['Sanskrit', 'SKT-06', [
        ['संस्कृत वर्ण एवं शब्द-परिचय', 'अकारान्त पुल्लिंग, आकारान्त स्त्रीलिंग व नपुंसकलिंग शब्द', ['पुल्लिंग-स्त्रीलिंग-नपुंसकलिंग परिचय', 'लट् लकार (वर्तमान काल) धातु रूप'], 'पठति, पठतः, पठन्ति'],
        ['सुभाषितानि एवं नीति श्लोकाः', 'संस्कृत श्लोकों का उच्चारण और हिंदी अनुवाद', ['सूक्ति एवं सुभाषितानि', 'संख्यावाचक शब्द १–२०'], 'एकः, द्वौ, त्रयः, चत्वारः, पञ्च'],
      ]],
    ],
    'Class 7': [
      ['Mathematics', 'MATH-07', [
        ['Integers, Rational Numbers & Exponents', 'Apply integer laws, rational arithmetic and exponent rules', ['Properties of Integers & Fractions', 'Laws of Exponents & Scientific Notation'], 'aᵐ × aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ'],
        ['Algebraic Expressions & Simple Equations', 'Model word problems with linear equations', ['Balancing Linear Equations', 'Like/Unlike Terms & Monomials'], 'ax + b = c ⇒ x = (c-b)/a'],
        ['Triangles, Congruence & Comparing Quantities', 'Use angle sum, Pythagoras intro, percentage & SI', ['Angle Sum & Exterior Angle Property', 'Percentage, Profit/Loss & Simple Interest'], 'SI = (P × R × T) / 100'],
      ]],
      ['Science', 'SCI-07', [
        ['Nutrition, Acids-Bases & Physical/Chemical Changes', 'Classify reactions and pH indicators', ['Autotrophic/Heterotrophic Nutrition', 'Litmus, Phenolphthalein & Neutralization'], 'Acid + Base → Salt + Water'],
        ['Heat, Motion, Electric Current & Light', 'Draw circuit diagrams and inspect mirrors/lenses', ['Conduction, Convection & Radiation', 'Speed-Time Graphs & Electromagnets'], 'Speed = Distance / Time; v = d/t'],
        ['Respiration, Transportation & Forests', 'Understand blood circulation, transpiration & ecosystems', ['Aerobic vs Anaerobic Respiration', 'Xylem, Phloem & Wastewater Treatment'], 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy'],
      ]],
      ['Social Science', 'SOC-07', [
        ['Medieval India: Kingdoms & Mughal Empire', 'Examine Delhi Sultanate, Mughals & Bhakti-Sufi', ['Chola Administration & Delhi Sultanate', 'Mughal Policies & Bhakti Movement'], 'Mansabdari & Zabti Systems'],
        ['Atmosphere, Weather, Water & Biosphere', 'Analyze atmospheric layers, winds, tides and ecosystems', ['Layers of Atmosphere & Greenhouse Effect', 'Ocean Currents & Natural Vegetation'], 'Troposphere → Stratosphere → Mesosphere'],
        ['State Government, Media & Markets', 'Understand MLA elections, healthcare equity & supply chains', ['Legislative Assembly & Role of Governor', 'Weekly Markets to Malls & Gender Equality'], 'MLA = Member of Legislative Assembly'],
      ]],
      ['English', 'ENG-07', [
        ['Reader & Supplementary Prose', 'Interpret tone, irony and social messages in texts', ['Inferential Comprehension', 'Idioms, Phrasal Verbs & Collocations'], 'Context clues & tone analysis'],
        ['Grammar & Writing Mastery', 'Transform Active-Passive voice & Direct-Indirect speech', ['Active & Passive Voice Rules', 'Formal Email, Report & Story Writing'], 'Be + Past Participle (V3)'],
      ]],
      ['Hindi', 'HIN-07', [
        ['साहित्य एवं काव्यांश बोध', 'मध्यकालीन व आधुनिक पाठों का आलोचनात्मक अध्ययन', ['कविता, निबंध एवं एकांकी पाठ', 'अलंकार व रस परिचय'], 'अनुप्रास, उपमा एवं रूपक अलंकार'],
        ['व्याकरण: समास, वाक्य भेद और लेखन', 'अर्थ व रचना के आधार पर वाक्य और पत्र-निबंध', ['समास के प्रमुख भेद', 'संवाद व सूचना लेखन'], 'तत्पुरुष, द्वंद्व, द्विगु, कर्मधारय, बहुव्रीहि'],
      ]],
      ['Sanskrit', 'SKT-07', [
        ['लङ् एवं लृट् लकार धातु रूप', 'भूतकाल व भविष्यत् काल में वाक्य निर्माण', ['लङ् लकार (भूतकाल) अभ्यास', 'लृट् लकार (भविष्यत् काल) अभ्यास'], 'अपठत् / पठिष्यति'],
        ['सदाचारः एवं विद्याधनम्', 'संधि, अव्यय और संस्कृत गद्यांश अनुवाद', ['प्रमुख अव्यय पदानि', 'संस्कृत संख्या १–५०'], 'यदा-तदा, अत्र-तत्र, सर्वत्र'],
      ]],
    ],
    'Class 8': [
      ['Mathematics', 'MATH-08', [
        ['Rational Numbers, Squares & Cubes', 'Prove algebraic properties and find square/cube roots', ['Prime Factorization for √ and ∛', 'Linear Equations in One Variable'], 'a² - b² = (a-b)(a+b)'],
        ['Algebraic Identities, Factorization & Mensuration', 'Factorize quadratics and compute cylinder/prism areas', ['Standard Identities & Splitting Middle Term', 'TSA/LSA & Volume of Cylinder/Cuboid'], 'V(cylinder) = πr²h; TSA = 2πr(r+h)'],
        ['Direct/Inverse Proportion, Compound Interest & Graphs', 'Compute CI annually/half-yearly and plot Cartesian graphs', ['Compound Interest Formula', 'Exponents, Powers & Line Graphs'], 'A = P(1 + R/100)ⁿ'],
      ]],
      ['Science', 'SCI-08', [
        ['Crop Production, Microorganisms & Conservation', 'Understand nitrogen cycle, vaccines and biodiversity', ['Kharif/Rabi Crops & Nitrogen Fixation', 'Beneficial vs Pathogenic Microbes'], 'Rhizobium fixes atmospheric N₂'],
        ['Coal/Petroleum, Combustion & Force/Pressure', 'Distinguish flame zones and compute pressure & friction', ['Calorific Value & Flame Zones', 'Contact/Non-contact Forces & Pressure'], 'Pressure = Force / Area (Pa)'],
        ['Sound, Chemical Effects of Current & Light', 'Relate frequency/amplitude, electroplating & reflection laws', ['Amplitude, Frequency & Audible Range', 'Laws of Reflection & Human Eye'], '20 Hz to 20,000 Hz; ∠i = ∠r'],
      ]],
      ['Social Science', 'SOC-08', [
        ['Modern India: Company Rule to 1947', 'Analyze 1857 Revolt, socio-religious reforms & Freedom Struggle', ['Revolt of 1857 & Tribal Uprisings', 'Gandhian Era & Indian Independence'], '1857 → 1885 → 1919 → 1942 → 1947'],
        ['Resources, Agriculture & Industries', 'Classify natural resources, major crops and industrial belts', ['Soil Conservation & Mineral Resources', 'Rice, Wheat, Cotton & IT/Steel Hubs'], 'Sustainable Resource Development'],
        ['Indian Constitution, Parliament & Judiciary', 'Explain Fundamental Rights, Secularism and Court Hierarchy', ['Preamble & 6 Fundamental Rights', 'Lok Sabha, Rajya Sabha & Supreme Court'], 'Articles 14–32: Fundamental Rights'],
      ]],
      ['English', 'ENG-08', [
        ['Prose, Poetry & Critical Reading', 'Identify theme, conflict and poetic imagery', ['Clauses, Conditionals & Modals', 'Unseen Literary & Factual Passages'], 'Zero, 1st, 2nd & 3rd Conditionals'],
        ['Advanced Composition & Synthesis', 'Write analytical articles, formal letters to editor & speeches', ['Reported Speech & Editing Errors', 'Letter to Editor & Debate Writing'], 'Salutation → Body → Call to Action'],
      ]],
      ['Hindi', 'HIN-08', [
        ['गद्य व पद्य साहित्य विश्लेषण', 'प्रेमचंद, दिनकर व आधुनिक कवियों की रचनाएँ', ['प्रमुख कहानियाँ एवं काव्य पाठ', 'प्रतीक व व्यंग्य विश्लेषण'], 'साहित्यिक समीक्षा एवं भावार्थ'],
        ['संपूर्ण व्याकरण: वाच्य, पद परिचय व अलंकार', 'रचनात्मक लेखन और शुद्ध वाक्य प्रयोग', ['वाच्य (कर्तृ, कर्म, भाव) एवं अलंकार', 'औपचारिक पत्र, विज्ञापन व निबंध'], 'रस, छंद व अलंकार परिचय'],
      ]],
      ['Sanskrit', 'SKT-08', [
        ['सन्धि, समास एवं प्रत्यय अभ्यास', 'तुमुन्, क्त्वा, ल्यप् प्रत्यय और दीर्घ-गुण संधि', ['स्वर संधि (दीर्घ, गुण, वृद्धि, यण्)', 'क्त्वा, तुमुन्, ल्यप् प्रत्यय'], 'पठित्वा, पठितुम्, आगम्य'],
        ['संस्कृत साहित्य एवं संवाद लेखन', 'अपादान-अधिकरण कारक और श्लोक अन्वय', ['प्रमुख उपपद विभक्तियाँ', 'संख्या १–१०० एवं समय लेखन'], 'सहयोगे तृतीया, नमः स्वस्ति स्वाहा चतुर्थी'],
      ]],
    ],
  };

  for (const [cls, subjects] of Object.entries(middleSpecs)) {
    for (const board of ['CBSE', 'BSEB'] as const) {
      for (const [sub, code, chaps] of subjects) {
        add(board, cls, 'General', sub, `${board}-${code}`, `${board} Official ${cls} ${sub} Curriculum`, chaps);
      }
    }
  }

  // Classes 9 & 10 (Secondary Board Foundation & Board Exam Stage)
  const secondarySpecs: Record<string, [string, string, [string, string, string[], string][]][]> = {
    'Class 9': [
      ['Mathematics', 'MATH-09', [
        ['Number Systems & Polynomials', 'Classify irrational numbers and apply Remainder/Factor Theorems', ['Irrational Numbers on Number Line & Rationalization', 'Algebraic Identities & Factorization of Cubics'], 'p(a) = 0 ⇔ (x-a) is factor; x³+y³+z³-3xyz'],
        ['Coordinate Geometry, Lines, Triangles & Circles', 'Prove triangle congruence and circle chord/angle theorems', ['Congruence Rules (SAS, ASA, SSS, RHS)', 'Angle Subtended by Arc & Cyclic Quadrilaterals'], 'Opposite angles of cyclic quad sum to 180°'],
        ['Heron’s Formula, Surface Areas, Volumes & Statistics', 'Compute cone/sphere surface/volume and frequency histograms', ['Heron Triangle Area', 'Cone, Hemisphere & Sphere Volume'], 'Area = √(s(s-a)(s-b)(s-c)); V(sphere) = 4/3 πr³'],
      ]],
      ['Science', 'SCI-09', [
        ['Matter, Atoms, Molecules & Structure of Atom', 'Apply mole/mass conservation and Bohr atomic models', ['Laws of Chemical Combination & Dalton Theory', 'Bohr Shells, Valency & Isotopes/Isobars'], '2n² electrons per shell; Mass = Protons + Neutrons'],
        ['Cell Biology, Tissues & Food Resources', 'Compare prokaryotic/eukaryotic organelles & plant/animal tissues', ['Mitochondria, Plastids & Cell Division', 'Meristematic, Xylem, Phloem & Muscular Tissues'], 'ATP = Energy Currency of Cell'],
        ['Motion, Laws of Motion, Gravitation & Work-Energy', 'Derive equations of motion, Newton laws & energy conservation', ['v=u+at, s=ut+½at², v²=u²+2as', 'F=ma, Universal Gravitation, KE=½mv² & Power'], 'F = G(Mm)/r²; Work = F·s·cosθ; v = fλ'],
      ]],
      ['Social Science', 'SOC-09', [
        ['French, Russian Revolutions & Nazism', 'Evaluate causes and global democratic legacy of revolutions', ['1789 French Revolution & Declaration of Rights', '1917 Bolshevik Revolution & Rise of Weimar/Hitler'], 'Liberty, Equality, Fraternity'],
        ['India: Size, Physical Features, Drainage & Climate', 'Analyze Himalayas, river systems and Indian monsoon', ['Himalayan vs Peninsular Rivers', 'Monsoon Mechanism, El-Nino & Wildlife'], '82°30′ E = Indian Standard Meridian'],
        ['Democracy, Constitution & Poverty/Food Security', 'Understand electoral systems, Parliament & economic challenges', ['Constitutional Design & Electoral Politics', 'Palampur Production, Human Capital & PDS'], 'Land, Labour, Physical & Human Capital'],
      ]],
      ['English', 'ENG-09', [
        ['Beehive / Panorama Prose & Poetry', 'Analyze character psychology, irony and poetic structure', ['Prose Analytical Questions', 'Poetic Devices & Extract-Based MCQs'], 'Theme, Tone, Imagery & Symbolism'],
        ['Grammar, Integrated Editing & Writing', 'Master modals, determiners, reported speech & descriptive paragraphs', ['Gap Filling, Omission & Transformation', 'Diary Entry & Story Composition'], 'Sequence of Tenses & Concord'],
      ]],
      ['Hindi', 'HIN-09', [
        ['क्षितिज / गोधूलि गद्य व काव्य खंड', 'प्रेमचंद, कबीर, रसखान व महादेवी वर्मा के पाठों की व्याख्या', ['गद्य पाठ समीक्षा', 'काव्य सौंदर्य एवं भावार्थ'], 'कबीर की साखियाँ, दो बैलों की कथा'],
        ['व्याकरण, उपसर्ग-प्रत्यय, समास व अलंकार', 'शब्द निर्माण व औपचारिक लेखन कौशल', ['समास, उपसर्ग, प्रत्यय व वाक्य भेद', 'पत्र, संवाद व अनुच्छेद लेखन'], 'शब्दालंकार व अर्थालंकार'],
      ]],
      ['Sanskrit', 'SKT-09', [
        ['शेमुषी / पीयूषम् पाठ एवं श्लोक व्याख्या', 'संस्कृत गद्य व पद्य का हिंदी अनुवाद और प्रश्नोत्तर', ['प्रमुख पाठों का सार एवं प्रश्नोत्तर', 'श्लोक अन्वय एवं भावार्थ'], 'धातु एवं शब्द रूप अभ्यास'],
        ['संस्कृत व्याकरण एवं अपठित अवबोधनम्', 'संधि, प्रत्यय, उपपद विभक्ति व चित्र वर्णन', ['व्यंजन एवं विसर्ग संधि परिचय', 'पत्र एवं अनुच्छेद लेखन'], 'लट्, लृट्, लङ्, लोट्, विधिलिङ् लकाराः'],
      ]],
    ],
    'Class 10': [
      ['Mathematics', 'MATH-10', [
        ['Real Numbers, Polynomials & Quadratic Equations', 'Prove irrationality, solve quadratics & arithmetic progressions', ['Euclid/Fundamental Theorem of Arithmetic', 'Quadratic Formula, Discriminant & AP nth Term'], 'x = (-b ± √(b²-4ac))/2a; Sₙ = n/2[2a+(n-1)d]'],
        ['Triangles (BPT), Coordinate Geometry & Trigonometry', 'Prove Thales BPT, use section formula & trig identities', ['Basic Proportionality Theorem & Similarity', 'Trigonometric Identities & Heights-Distances'], 'sin²θ + cos²θ = 1; d = √((x₂-x₁)²+(y₂-y₁)²)'],
        ['Circles, Surface Areas/Volumes, Statistics & Probability', 'Prove tangent theorems and compute Mean/Median/Mode', ['Tangent Perpendicular to Radius & Equal Tangents', 'Grouped Mean, Median, Mode & Probability'], 'Mode = l + [(f₁-f₀)/(2f₁-f₀-f₂)] × h'],
      ]],
      ['Science', 'SCI-10', [
        ['Chemical Reactions, Acids-Bases, Metals & Carbon', 'Balance equations, metallurgy & IUPAC carbon compounds', ['Types of Reactions, pH Scale & Chlor-Alkali', 'Homologous Series, Ethanol, Ethanoic Acid & Soaps'], 'CₙH₂ₙ₊₂ (Alkane), CₙH₂ₙ (Alkene), CₙH₂ₙ₋₂ (Alkyne)'],
        ['Life Processes, Control, Reproduction & Heredity', 'Trace digestion, nephron, neuron, DNA & Mendel crosses', ['Autotrophic/Heterotrophic, Heart & Nephron', 'Reflex Arc, Hormones, Mendel Monohybrid/Dihybrid'], 'F2 Phenotypic Ratio 3:1 & 9:3:3:1'],
        ['Light, Human Eye, Electricity & Magnetic Effects', 'Apply mirror/lens formulas, Ohm law & Fleming rules', ['1/f = 1/v + 1/u (Mirror); 1/f = 1/v - 1/u (Lens)', 'V = IR, Series/Parallel Resistors, P = VI & Solenoid'], 'P = V²/R = I²R; R = ρ(L/A)'],
      ]],
      ['Social Science', 'SOC-10', [
        ['Nationalism in Europe & India', 'Trace European unification & Indian freedom movements', ['1848 Revolutions, Italy/Germany Unification', 'Non-Cooperation, Civil Disobedience & Quit India'], '1915–1947 National Movement'],
        ['Resources, Agriculture, Minerals & Manufacturing', 'Map soil types, cropping patterns & industrial corridors', ['Soil Types, Dams & Water Conservation', 'Wheat/Rice Belts, Coal/Iron & Lifelines of Economy'], 'Rabi, Kharif & Zaid Crops'],
        ['Power Sharing, Federalism, Money-Credit & Globalization', 'Compare Belgian/Sri Lankan models, RBI credit & WTO', ['Federalism, Political Parties & Outcomes of Democracy', 'Formal vs Informal Credit, SHGs & Consumer Rights'], 'RBI = Central Bank of India'],
      ]],
      ['English', 'ENG-10', [
        ['First Flight / Panorama Literature', 'Critically analyze literary extracts and thematic essays', ['Prose & Supplementary Analytical Answers', 'Poetic Tone, Rhyme & Metaphors'], 'Long-answer thematic framing'],
        ['Board Grammar & Formal Writing', 'Ace analytical paragraphs, letters to editor & editing tasks', ['Tenses, Modals, Determiners & Reported Speech', 'Analytical Paragraph & Formal Enquiry Letters'], 'Data-backed structured paragraphs'],
      ]],
      ['Hindi', 'HIN-10', [
        ['क्षितिज-कृतिका / गोधूलि-वर्णिका', 'सूरदास, तुलसीदास, निराला व गद्य पाठों की बोर्ड तैयारी', ['काव्य खंड सप्रसंग व्याख्या', 'गद्य व पूरक पाठ्यपुस्तक प्रश्नोत्तर'], 'तुलसीदास राम-लक्ष्मण-परशुराम संवाद'],
        ['बोर्ड व्याकरण एवं लेखन कौशल', 'रचना के आधार पर वाक्य, वाच्य, पद परिचय व विज्ञापन', ['वाक्य भेद, वाच्य व अलंकार', 'ई-मेल, स्ववृत्त व संदेश लेखन'], 'बोर्ड मार्किंग स्कीम प्रारूप'],
      ]],
      ['Sanskrit', 'SKT-10', [
        ['शेमुषी-2 / पीयूषम्-2 साहित्य', 'श्लोक अन्वय, भावार्थ, प्रश्ननिर्माण व घटनाक्रम', ['पठित गद्यांश व पद्यांश बोध', 'अन्वय व पर्याय-विपर्यय पदानि'], 'यथा निर्देशम् उत्तरत'],
        ['बोर्ड संस्कृत व्याकरणम्', 'संधि, समास, प्रत्यय (मतुप्, ठक्, त्व, तल्), वाच्य व पत्र', ['तत्पुरुष, अव्ययीभाव, द्वंद्व, बहुव्रीहि समास', 'संस्कृत अनुवाद व चित्र वर्णनम्'], 'कर्तृवाच्य ↔ कर्मवाच्य परिवर्तनम्'],
      ]],
    ],
  };

  for (const [cls, subjects] of Object.entries(secondarySpecs)) {
    for (const board of ['CBSE', 'BSEB'] as const) {
      for (const [sub, code, chaps] of subjects) {
        add(board, cls, 'General', sub, `${board}-${code}`, `${board} Board Exam ${cls} ${sub}`, chaps);
      }
    }
  }

  // Class 11 & 12 Streams: Science, Commerce, Arts / Humanities
  const seniorSubjects: Record<string, Record<string, [string, string, [string, string, string[], string][]][]>> = {
    'Class 11': {
      Science: [
        ['Physics', 'PHY-11', [
          ['Units, Motion in Straight Line & Plane', 'Master dimensional analysis, calculus kinematics & projectiles', ['Dimensional Analysis & Significant Figures', 'Projectile Motion & Relative Velocity'], 'R = u²sin2θ/g; H = u²sin²θ/(2g)'],
          ['Laws of Motion, Work-Energy & Rotational Mechanics', 'Apply FBD, conservation laws & moment of inertia', ['Friction, Banking of Roads & Circular Dynamics', 'Torque, Angular Momentum & Rolling Motion'], 'τ = Iα; L = Iω; K_rot = ½Iω²'],
          ['Gravitation, Thermodynamics & Waves', 'Derive orbital velocity, Carnot cycle & standing waves', ['Kepler Laws & Escape Velocity', 'First/Second Law of Thermodynamics & SHM'], 'v_esc = √(2GM/R); ΔQ = ΔU + ΔW'],
        ]],
        ['Chemistry', 'CHE-11', [
          ['Mole Concept, Atomic Structure & Periodicity', 'Compute stoichiometry, quantum numbers & periodic trends', ['Molarity, Limiting Reagent & Quantum Numbers', 'Ionization Enthalpy & Electronegativity'], 'n = m/M; Eₙ = -13.6 Z²/n² eV'],
          ['Chemical Bonding, Thermodynamics & Equilibrium', 'Apply VSEPR, hybridization, Gibbs energy & Le Chatelier', ['Hybridization (sp, sp², sp³) & MOT', 'ΔG = ΔH - TΔS, Kp/Kc & Ionic pH Buffer'], 'pH = pKₐ + log([Salt]/[Acid])'],
          ['Redox Reactions & Organic Chemistry Principles', 'Balance redox equations and trace GOC effects & hydrocarbons', ['Inductive, Resonance & Hyperconjugation', 'Alkanes, Alkenes, Alkynes & Benzene'], 'Hückel Aromaticity: (4n + 2) π electrons'],
        ]],
        ['Mathematics', 'MATH-11', [
          ['Sets, Relations, Functions & Trigonometry', 'Plot domain-range and derive compound angle identities', ['Domain, Range & Types of Functions', 'Compound, Double & Triple Angle Identities'], 'sin(A±B) = sinA cosB ± cosA sinB'],
          ['Complex Numbers, Permutations, Binomial & Sequences', 'Use Argand plane, nCr, Binomial theorem & AP/GP/AM-GM', ['Quadratic Roots in Complex Plane', 'Binomial Expansion & Geometric Progressions'], '(a+b)ⁿ = Σ ⁿCᵣ aⁿ⁻ʳ bʳ'],
          ['Conic Sections, Limits, Derivatives & Probability', 'Analyze parabola/ellipse/hyperbola & first-principle derivatives', ['Circle, Parabola, Ellipse & Hyperbola', 'Limits, Sandwich Theorem & First-Principle Derivative'], 'lim(x→0) (sin x)/x = 1; d/dx(xⁿ) = n xⁿ⁻¹'],
        ]],
        ['Biology', 'BIO-11', [
          ['Diversity of Living World & Plant Kingdom', 'Classify 5 kingdoms and compare algae to angiosperms', ['Binomial Nomenclature & 5 Kingdoms', 'Bryophytes, Pteridophytes, Gymnosperms'], 'Alternation of Generations'],
          ['Cell Cycle, Biomolecules & Plant Physiology', 'Trace mitosis/meiosis, photosynthesis C3/C4 & respiration', ['Prophase I Crossing Over & Enzymes', 'Light Reaction, Calvin Cycle & Krebs Cycle'], 'ATP yield in aerobic respiration: ~36–38 ATP'],
          ['Human Physiology', 'Detail breathing, cardiac cycle, nephron & neural impulse', ['ECG, Double Circulation & Urine Formation', 'Action Potential & Endocrine Hormones'], 'Cardiac Output = Stroke Volume × Heart Rate'],
        ]],
        ['English', 'ENG-11', [
          ['Hornbill & Snapshots Literature', 'Analyze essays, travelogues and dramatic irony', ['The Portrait of a Lady & Laburnum Top', 'Mother’s Day & Birth'], 'Character conflict & narrative voice'],
          ['Note-Making, Classifieds & Grammar', 'Write crisp notes, summaries, posters & speeches', ['Note-Making & Summarizing', 'Debate, Speech & Reordering Clauses'], 'Heading → Subheadings → Key Abbreviations'],
        ]],
        ['Hindi', 'HIN-11', [
          ['आरोह-1 एवं वितान-1 साहित्य', 'कबीर, मीरा, प्रेमचंद व कृष्णनाथ की रचनाओं का विश्लेषण', ['गद्य और काव्य खंड प्रश्नोत्तर', 'भारतीय गायिकाओं में बेजोड़: लता मंगेशकर'], 'भाव-पक्ष एवं कला-पक्ष'],
          ['अभिव्यक्ति और माध्यम', 'जनसंचार, पत्रकारिता लेखन व स्ववृत्त निर्माण', ['प्रिंट, रेडियो व टीवी लेखन', 'कार्यालयी पत्र व प्रतिवेदन'], 'उल्टा पिरामिड शैली (इंट्रो-बॉडी-समापन)'],
        ]],
      ],
      Commerce: [
        ['Accountancy', 'ACC-11', [
          ['Accounting Fundamentals & Journal-Ledger', 'Apply GAAP, double-entry rules and Trial Balance', ['Golden Rules of Accounting & GST Entries', 'Cash Book, Subsidiary Books & Trial Balance'], 'Assets = Liabilities + Capital'],
          ['Bank Reconciliation, Depreciation & Financial Statements', 'Compute SLM/WDV depreciation and Trading/P&L/Balance Sheet', ['BRS & Rectification of Errors', 'Final Accounts with Adjustments'], 'Gross Profit = Net Sales - COGS'],
        ]],
        ['Business Studies', 'BST-11', [
          ['Nature of Business & Forms of Organization', 'Compare Sole Proprietorship, Partnership, Cooperative & Company', ['MOA, AOA & Incorporation Stages', 'Public, Private & Global Enterprises'], 'Company = Separate Legal Entity'],
          ['E-Business, Social Responsibility & Small Business', 'Analyze MSME funding, internal/international trade & ethics', ['E-Banking & Outsourcing', 'Retail Trade, GST & Export Procedures'], 'CSR & Business Ethics'],
        ]],
        ['Economics', 'ECO-11', [
          ['Statistics for Economics', 'Collect data, draw Lorenz/histograms & compute dispersion/correlation', ['Mean, Median, Mode & Quartiles', 'Karl Pearson Correlation & Index Numbers'], 'r = Σxy / √(Σx² · Σy²)'],
          ['Introductory Microeconomics', 'Model consumer equilibrium, demand elasticity & production costs', ['Utility Analysis & Indifference Curves', 'Law of Demand, Elasticity & Cost Curves'], 'MUₓ/Pₓ = MUᵧ/Pᵧ; e_d = (%ΔQ)/(%ΔP)'],
        ]],
        ['English', 'ENG-11C', [
          ['Hornbill & Snapshots + Business Writing', 'Build reading inference and formal commercial correspondence', ['Literature Comprehension', 'Business Letters & Note-Making'], 'Formal tone & executive clarity'],
        ]],
        ['Hindi', 'HIN-11C', [
          ['आरोह-1, वितान-1 एवं जनसंचार', 'साहित्य बोध तथा व्यावसायिक कार्यालयी पत्राचार', ['गद्य-पद्य समीक्षा', 'कार्यालयी ज्ञापन व प्रतिवेदन'], 'औपचारिक हिंदी लेखन'],
        ]],
      ],
      'Arts / Humanities': [
        ['History', 'HIS-11', [
          ['Writing and City Life (Mesopotamia) & Roman Empire', 'Examine early urbanization, cuneiform & Mediterranean trade', ['Mesopotamian Temples, Trade & Script', 'Three Continents Roman Empire'], '3200 BCE Urban Revolution'],
          ['Nomadic Empires, Three Orders & Paths to Modernization', 'Compare Genghis Khan, European feudalism & Japan/China modernization', ['Feudalism & Renaissance Humanism', 'Meiji Restoration & Chinese Revolution'], 'Primary & Archaeological Sources'],
        ]],
        ['Geography', 'GEO-11', [
          ['Fundamentals of Physical Geography', 'Explain plate tectonics, geomorphic agents & climate zones', ['Interior of Earth & Continental Drift', 'Atmospheric Circulation & Ocean Salinity'], 'Ring of Fire & Monsoon Systems'],
          ['India: Physical Environment', 'Study physiographic divisions, drainage, soils & disasters', ['Himalayas, Northern Plains & Deccan Plateau', 'Natural Vegetation & Flood/Drought Management'], '6 Physiographic Divisions of India'],
        ]],
        ['Political Science', 'POL-11', [
          ['Indian Constitution at Work', 'Analyze Fundamental Rights, Election Commission & Federalism', ['Constituent Assembly & Rights/Duties', 'Executive, Legislature, Judiciary & Local Governments'], 'Articles 12–51A; 73rd & 74th Amendments'],
          ['Political Theory', 'Critically examine Liberty, Equality, Justice, Rights & Citizenship', ['Negative vs Positive Liberty', 'Rawls Veil of Ignorance & Secularism'], 'Equality of Opportunity vs Outcome'],
        ]],
        ['Economics', 'ECO-11A', [
          ['Statistics & Microeconomics Core', 'Interpret economic charts, demand/supply shifts & market equilibrium', ['Collection/Presentation & Central Tendency', 'Consumer Demand & Producer Supply'], 'Equilibrium: Qd = Qs'],
        ]],
        ['Sociology', 'SOC-11', [
          ['Introducing Sociology & Social Institutions', 'Understand sociological imagination, culture, family & stratification', ['Sociology vs Common Sense', 'Family, Marriage, Caste, Class & Religion'], 'C. Wright Mills: Sociological Imagination'],
          ['Social Change & Western/Indian Sociologists', 'Compare Marx, Durkheim, Weber & Indian thinkers (Ghurye, Srinivas)', ['Mechanical vs Organic Solidarity', 'Sanskritization & Modernization'], 'Social Structure vs Social Agency'],
        ]],
        ['Psychology', 'PSY-11', [
          ['Methods of Psychology & Biological Bases', 'Distinguish observation, experiment, case study & neural pathways', ['Schools of Psychology & Research Methods', 'Neuron, Brain Lobes & Endocrine System'], 'Independent vs Dependent Variable'],
          ['Perception, Learning, Memory & Motivation', 'Apply classical/operant conditioning & Atkinson-Shiffrin memory model', ['Pavlov, Skinner & Observational Learning', 'Sensory, Short-Term & Long-Term Memory'], 'Encoding → Storage → Retrieval'],
        ]],
        ['Philosophy', 'PHI-11', [
          ['Indian & Western Epistemology & Logic', 'Compare Nyaya, Buddhism, Jainism & Descartes/Kant reasoning', ['Darshana Systems: Nyaya, Sankhya, Vedanta', 'Syllogism, Deductive & Inductive Validity'], 'Pramanas: Pratyaksha, Anumana, Shabda'],
          ['Ethics, Freedom & Determinism', 'Evaluate moral relativism, utilitarianism and virtue ethics', ['Aristotle Virtue Ethics & Kantian Duty', 'Gandhian Ahimsa & Satyagraha'], 'Categorical Imperative'],
        ]],
        ['Hindi', 'HIN-11A', [
          ['आरोह-1, वितान-1 एवं सृजनात्मक लेखन', 'काव्य, कथा साहित्य व जनसंचार माध्यमों का अध्ययन', ['सप्रसंग व्याख्या व समीक्षा', 'फीचर, आलेख व पत्र लेखन'], 'काव्य-शिल्प एवं भाषा-शैली'],
        ]],
        ['English', 'ENG-11A', [
          ['Literature, Critical Essays & Composition', 'Analyze prose themes, poetic devices and structured debates', ['Hornbill & Snapshots Analysis', 'Note-Making, Debates & Speeches'], 'Evidence-driven critical writing'],
        ]],
      ],
    },
    'Class 12': {
      Science: [
        ['Physics', 'PHY-12', [
          ['Electrostatics, Current Electricity & Magnetism', 'Apply Gauss Law, Kirchhoff rules, Biot-Savart & Faraday EMI', ['Coulomb, Gauss Law & Capacitors', 'Kirchhoff Loops, Wheatstone, AC & Transformers'], 'Φ = q/ε₀; V = IR; e = -dΦ/dt'],
          ['Optics, Dual Nature, Atoms & Semiconductors', 'Solve lens/prism ray optics, YDSE, photoelectric & p-n diodes', ['Snell Law, Lens Maker & Wave Interference', 'Einstein Photoelectric, Bohr Spectra & Rectifiers'], 'hν = φ₀ + K_max; 1/f = (n-1)(1/R₁-1/R₂)'],
        ]],
        ['Chemistry', 'CHE-12', [
          ['Solutions, Electrochemistry & Chemical Kinetics', 'Apply Raoult law, Nernst equation & rate-order kinetics', ['Colligative Properties & Van’t Hoff Factor', 'Nernst Equation, First-Order Half-Life & Arrhenius'], 'E = E° - (0.0591/n)logQ; t₁/₂ = 0.693/k'],
          ['d/f Block, Coordination & Organic Chemistry', 'Name Werner complexes and trace SN1/SN2, Aldol & Amines', ['CFT & IUPAC Coordination Compounds', 'Haloalkanes, Alcohols, Aldehydes, Amines & Biomolecules'], 'SN1 (racemic) vs SN2 (inversion)'],
        ]],
        ['Mathematics', 'MATH-12', [
          ['Matrices, Determinants, Continuity & Derivatives', 'Solve linear systems via A⁻¹ and apply Chain/Maxima-Minima', ['Inverse Matrix, Adjoint & Cramer/System Solution', 'Continuity, Chain Rule, Tangents & Optimization'], 'A⁻¹ = adj(A)/|A|; dy/dx = 0 at extrema'],
          ['Integrals, Differential Equations, Vectors & 3D/Probability', 'Compute definite integrals, variable-separable ODEs & Bayes theorem', ['Integration by Parts, King Property & Area Under Curves', 'Dot/Cross Products, Skew Lines & Bayes Theorem'], '∫₀ᵃ f(x)dx = ∫₀ᵃ f(a-x)dx; P(A|B) Bayes'],
        ]],
        ['Biology', 'BIO-12', [
          ['Reproduction, Genetics & Molecular Inheritance', 'Trace gametogenesis, DNA replication, Lac Operon & pedigree', ['Pollination, Embryogenesis & Mendelian Disorders', 'Replication, Transcription, Translation & DNA Fingerprinting'], 'DNA → RNA → Protein (Central Dogma)'],
          ['Biotechnology & Ecology', 'Apply rDNA, PCR, ELISA and model ecological pyramids', ['Restriction Enzymes, Vectors & Bt Cotton', 'Population Growth Curves & Biodiversity Hotspots'], 'dN/dt = rN((K-N)/K)'],
        ]],
        ['English', 'ENG-12', [
          ['Flamingo & Vistas Literature', 'Analyze themes of linguistic chauvinism, courage & human dignity', ['The Last Lesson, Deep Water & Indigo', 'My Mother at Sixty-Six & The Third Level'], 'Board 5-mark analytical extrapolation'],
          ['Advanced Writing Skills', 'Write formal notices, invitations, job applications & articles', ['Job Application + Bio-Data', 'Report, Article & Letter to Editor'], 'Official CBSE/BSEB layout rubrics'],
        ]],
        ['Hindi', 'HIN-12', [
          ['आरोह-2 एवं वितान-2 साहित्य', 'हरिवंश राय बच्चन, निराला, महादेवी व फणीश्वरनाथ रेणु', ['काव्य व्याख्या व गद्य प्रश्नोत्तर', 'सिल्वर वैडिंग व अतीत में दबे पाँव'], 'साहित्यिक सौंदर्य एवं संदर्भ'],
          ['कार्यालयी हिंदी व रचनात्मक लेखन', 'अप्रत्याशित विषयों पर लेखन, कहानी-नाट्य रूपांतरण व पत्रकारिता', ['नए और अप्रत्याशित विषयों पर लेखन', 'कविता/नाटक की रचना प्रक्रिया'], 'संरचनात्मक स्पष्टता'],
        ]],
      ],
      Commerce: [
        ['Accountancy', 'ACC-12', [
          ['Partnership Firms & Goodwill/Reconstitution', 'Account for admission, retirement, death & dissolution', ['Sacrificing/Gaining Ratio & Goodwill Valuation', 'Revaluation Account & Dissolution Realisation'], 'New Ratio = Old - Sacrificed'],
          ['Company Accounts & Financial Statement Analysis', 'Account for share forfeiture, debentures & Cash Flow Statement', ['Issue/Forfeiture of Shares & Debentures', 'Accounting Ratios & Cash Flow (AS-3)'], 'Current Ratio = CA / CL (Ideal 2:1)'],
        ]],
        ['Business Studies', 'BST-12', [
          ['Management Principles, Planning & Organizing', 'Apply Fayol 14 principles, Taylor scientific management & SWOT', ['Fayol & Taylor Principles', 'Planning Process, Delegation & Decentralization'], 'PODSCORB Management Cycle'],
          ['Financial Management, Marketing & Consumer Protection', 'Compute leverage, 4Ps marketing mix & CPA 2019 consumer rights', ['Capital Structure & Working Capital', 'Product, Price, Place, Promotion & Consumer Courts'], 'ROI vs Cost of Debt (Trading on Equity)'],
        ]],
        ['Economics', 'ECO-12', [
          ['Macroeconomics: National Income, Money & Budget', 'Compute GDP via Value-Added, Income & Expenditure + Multiplier', ['Circular Flow & GDPmp to NNPfc', 'RBI Monetary Policy, AD-AS & Government Budget'], 'k = 1/(1-MPC); GDP = C + I + G + (X-M)'],
          ['Indian Economic Development', 'Evaluate 1947–1991 planning, LPG reforms & India-China-Pakistan comparison', ['1991 LPG Reforms (Liberalization, Privatization, Globalization)', 'Rural Development, Employment & Sustainable Growth'], '1991 New Economic Policy'],
        ]],
        ['English', 'ENG-12C', [
          ['Flamingo & Vistas + Executive Writing', 'Critically analyze literature and draft corporate reports/letters', ['Literature Extracts & Long Answers', 'Job Applications, Notices & Reports'], 'Precision & persuasive structure'],
        ]],
        ['Hindi', 'HIN-12C', [
          ['आरोह-2, वितान-2 एवं व्यावसायिक लेखन', 'बोर्ड साहित्य एवं पत्रकारिता/कार्यालयी लेखन', ['सप्रसंग व्याख्या व प्रश्नोत्तर', 'पत्रकारिता व निबंध लेखन'], 'शुद्ध वर्तनी व भाषा प्रवाह'],
        ]],
      ],
      'Arts / Humanities': [
        ['History', 'HIS-12', [
          ['Themes in Indian History I & II (Harappa to Mughals)', 'Synthesize archaeological, epigraphic & chronicle evidence', ['Bricks, Beads & Bones (Harappa) + Ashoka Inscriptions', 'Bhakti-Sufi Traditions, Vijayanagara & Ain-i-Akbari'], 'Numismatics & Epigraphy'],
          ['Themes in Indian History III (Colonialism to Constitution)', 'Evaluate 1857 Revolt, Gandhi National Movement & Constituent Assembly', ['1857 Representations & Partition Oral Histories', 'Making of Indian Constitution Debates'], '1946–1949 Constituent Assembly'],
        ]],
        ['Geography', 'GEO-12', [
          ['Fundamentals of Human Geography', 'Model population pyramids, HDI, primary-quaternary activities & trade', ['Demographic Transition & Human Development Index', 'Quinary Services, Transport Networks & WTO'], 'HDI = Health, Education & Income'],
          ['India: People and Economy', 'Analyze migration, water/mineral distribution & sustainable planning', ['Population Density & Urbanization Patterns', 'Irrigation, Energy Resources & Target-Area Planning'], 'Growth vs Equity Planning'],
        ]],
        ['Political Science', 'POL-12', [
          ['Contemporary World Politics', 'Examine post-Cold War multipolarity, UN reform, EU/ASEAN & environment', ['End of Bipolarity & Alternative Centres of Power', 'South Asia, UN Security Council & Global Security'], 'SAARC, ASEAN, BRICS & UN Charter'],
          ['Politics in India Since Independence', 'Analyze nation-building, emergency, regional aspirations & coalitions', ['Integration of Princely States & Green Revolution', '1975 Emergency, Mandal & Coalition Era'], 'Federal Accommodation & Consensus'],
        ]],
        ['Economics', 'ECO-12A', [
          ['Macroeconomics & Indian Economy', 'Analyze National Income, Money/Banking, Budget & 1991 Reforms', ['GDP Calculation & Credit Creation', 'Fiscal Deficit, BoP & India’s Development Path'], 'Fiscal Deficit = Total Exp - Non-Debt Receipts'],
        ]],
        ['Sociology', 'SOC-12', [
          ['Indian Society: Demography, Caste & Exclusion', 'Examine demographic dividend, caste dynamics, tribes & gender equality', ['Demographic Transition in India', 'Social Inequality, Exclusion & Women’s Movements'], 'Unity in Cultural Diversity'],
          ['Social Change & Development in India', 'Analyze structural/cultural change, agrarian reforms & mass media', ['Sanskritization, Westernization & Industrialization', 'Panchayati Raj, Social Movements & Globalization'], 'Structural vs Cultural Change'],
        ]],
        ['Psychology', 'PSY-12', [
          ['Intelligence, Personality & Psychological Disorders', 'Compare Gardner/Sternberg IQ models, Big Five & DSM/ICD disorders', ['Triarchic & Multiple Intelligences', 'Freud, Humanistic Theories & Anxiety/Mood Disorders'], 'IQ = (MA / CA) × 100'],
          ['Therapies, Attitudes & Group Dynamics', 'Evaluate CBT, humanistic therapy, prejudice reduction & social influence', ['Psychodynamic, Behaviour & Cognitive Therapies', 'Conformity, Compliance, Obedience & Stress Coping'], 'Eustress vs Distress & CBT'],
        ]],
        ['Philosophy', 'PHI-12', [
          ['Ethics: Applied, Environmental & Professional', 'Apply utilitarian, deontological & Nishkama Karma ethics to dilemmas', ['Bhagavad Gita Nishkama Karma & Buddhist Middle Path', 'Bioethics, Environmental Ethics & Animal Rights'], 'Consequentialism vs Deontology'],
          ['Epistemology, Truth & Social Philosophy', 'Examine Rationalism vs Empiricism, Logical Fallacies & Sarvodaya', ['Descartes Cogito, Locke Tabula Rasa & Kant Synthesis', 'Informal Fallacies & Gandhi Sarvodaya'], 'A priori vs A posteriori Knowledge'],
        ]],
        ['Hindi', 'HIN-12A', [
          ['आरोह-2, वितान-2 एवं सृजनात्मक साहित्य', 'काव्य, गद्य और आलोचनात्मक निबंध लेखन', ['संदर्भ-प्रसंग व्याख्या', 'फीचर, आलेख व अपठित बोध'], 'रचनात्मक अभिव्यक्ति'],
        ]],
        ['English', 'ENG-12A', [
          ['Flamingo & Vistas + Humanities Analysis', 'Connect literature with historical, psychological & ethical perspectives', ['Extract & Long Analytical Questions', 'Article, Editorial Letter & Debate'], 'Critical synthesis'],
        ]],
      ],
    },
  };

  for (const [cls, streamMap] of Object.entries(seniorSubjects)) {
    for (const [stream, subjects] of Object.entries(streamMap)) {
      for (const board of ['CBSE', 'BSEB'] as const) {
        for (const [sub, code, chaps] of subjects) {
          add(board, cls, stream, sub, `${board}-${code}`, `${board} ${cls} (${stream}) ${sub}`, chaps);
        }
      }
    }
  }

  return catalog;
}
