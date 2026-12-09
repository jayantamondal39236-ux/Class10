import { PYQPaper } from '../types';

export const PYQ_PAPERS: PYQPaper[] = [
  {
    id: 'pyq-2026-math',
    year: 2026,
    subject: 'Mathematics',
    paperCode: 'MTH-10-2026-A',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Quadratic Equations', 'Partnership', 'Circle Theorems', 'Heights & Distances', 'Ogive'],
    generalInstructions: [
      'Special credit will be given for concise, logically ordered proofs.',
      'Rough work must be shown in the margin.',
    ],
    sections: [
      {
        sectionTitle: 'Section I — Compulsory Short Problems',
        instructions: 'Answer all questions (1–2 marks).',
        questions: [
          {
            qNo: '1',
            prompt: 'A and B start a business investing ₹15,000 and ₹25,000 respectively. Out of an annual profit of ₹16,000, find B’s share.',
            marks: 2,
            solutionHint: 'Capital ratio A:B = 15,000:25,000 = 3:5. B’s share = (5/8) × 16,000 = ₹10,000.',
          },
          {
            qNo: '2',
            prompt: 'If x = 3 + 2√2, find the value of x + 1/x.',
            marks: 2,
            solutionHint: '1/x = 1/(3 + 2√2) = 3 − 2√2. Thus x + 1/x = (3 + 2√2) + (3 − 2√2) = 6.',
          },
        ],
      },
      {
        sectionTitle: 'Section II — Theorems & Constructions',
        instructions: '5 marks each.',
        questions: [
          {
            qNo: '3',
            prompt: 'Prove that the angle subtended by an arc at the centre of a circle is double the angle subtended by it at any point on the remaining part of the circle.',
            marks: 5,
            solutionHint: 'Join vertex A on circumference to centre O and extend to D. Use exterior angle theorem on isosceles triangles OAB and OAC: ∠BOD = 2∠OAB and ∠COD = 2∠OAC; add to obtain ∠BOC = 2∠BAC.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2025-phy',
    year: 2025,
    subject: 'Physical Science',
    paperCode: 'PHY-10-2025-B',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Charles’ Law', 'Refraction', 'Ohm’s Law', 'Periodic Trends', 'Alkanes & Alkenes'],
    generalInstructions: ['Support chemical tests with balanced equations.'],
    sections: [
      {
        sectionTitle: 'Group A — Concept & Formula Checks',
        instructions: 'Answer all.',
        questions: [
          {
            qNo: '1',
            prompt: 'A fixed mass of gas occupies 400 cm³ at 27 °C. What volume will it occupy at 127 °C if pressure remains constant?',
            marks: 2,
            solutionHint: 'T₁ = 300 K, T₂ = 400 K. By Charles’ Law V₁/T₁ = V₂/T₂ ⇒ V₂ = 400 × (400/300) = 533.33 cm³.',
          },
          {
            qNo: '2',
            prompt: 'Write the IUPAC name of CH₃–CH=CH₂ and state one chemical test to distinguish between ethane and ethene.',
            marks: 3,
            solutionHint: 'IUPAC name: Propene. Ethene decolorizes reddish-brown bromine water (or alkaline KMnO₄), whereas ethane does not.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2024-life',
    year: 2024,
    subject: 'Life Science',
    paperCode: 'BIO-10-2024-A',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Nervous System', 'Heredity', 'Evolution', 'Nitrogen Cycle'],
    generalInstructions: ['Label diagrams neatly on the right side.'],
    sections: [
      {
        sectionTitle: 'Section A — Short & Long Questions',
        instructions: 'Answer as directed.',
        questions: [
          {
            qNo: '1',
            prompt: 'State two structural differences between DNA and RNA.',
            marks: 2,
            solutionHint: 'DNA is double-stranded with deoxyribose sugar and thymine; RNA is single-stranded with ribose sugar and uracil instead of thymine.',
          },
          {
            qNo: '2',
            prompt: 'Explain Darwin’s theory of Natural Selection using the concepts of overproduction, struggle for existence, and survival of the fittest.',
            marks: 5,
            solutionHint: 'Detail high reproductive rate, limited resources leading to intra/inter-specific struggle, favorable heritable variations surviving, and gradual speciation.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2023-hist',
    year: 2023,
    subject: 'History',
    paperCode: 'HIS-10-2023-A',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Historiography', 'Swadeshi Movement', 'Peasant Movements', 'Princely States Integration'],
    generalInstructions: ['Provide historical dates where known.'],
    sections: [
      {
        sectionTitle: 'Section A — Historical Analysis',
        instructions: 'Answer in clear paragraphs.',
        questions: [
          {
            qNo: '1',
            prompt: 'Why is the "Ilbert Bill" controversy of 1883 considered a turning point in the growth of Indian political consciousness?',
            marks: 4,
            solutionHint: 'The organized European agitation against empowering Indian judges exposed racial double standards and inspired Indian leaders to form unified national platforms like the Indian National Conference (1883) and INC (1885).',
          },
          {
            qNo: '2',
            prompt: 'Discuss Sardar Vallabhbhai Patel’s role in integrating the princely states of Hyderabad and Junagadh after 1947.',
            marks: 4,
            solutionHint: 'Cover Instrument of Accession diplomacy, Junagadh plebiscite (1948), and Operation Polo in Hyderabad (September 1948).',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2022-geo',
    year: 2022,
    subject: 'Geography',
    paperCode: 'GEO-10-2022-C',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['River Work', 'Monsoon Mechanism', 'Ocean Currents', 'Topographical Maps'],
    generalInstructions: ['Draw diagrams for landforms and pressure belts.'],
    sections: [
      {
        sectionTitle: 'Group A — Physical & Indian Geography',
        instructions: 'Answer clearly.',
        questions: [
          {
            qNo: '1',
            prompt: 'What is a "Rain Shadow Region"? Give one prominent example from India.',
            marks: 2,
            solutionHint: 'The leeward side of a mountain barrier that receives scanty rainfall from descending dry winds; e.g., the Deccan interior east of the Western Ghats.',
          },
          {
            qNo: '2',
            prompt: 'Explain three factors controlling the origin and direction of Ocean Currents.',
            marks: 5,
            solutionHint: 'Planetary winds, Earth’s rotation (Coriolis effect), and temperature/salinity differences + coastline configuration.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2020-eng',
    year: 2020,
    subject: 'English',
    paperCode: 'ENG-10-2020-A',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Reading Unseen', 'Voice & Narration', 'Joining Sentences', 'Process Writing'],
    generalInstructions: ['Adhere to word limits in writing tasks.'],
    sections: [
      {
        sectionTitle: 'Section A — Applied Grammar & Process Writing',
        instructions: 'Do as directed.',
        questions: [
          {
            qNo: '1',
            prompt: 'Join into a single simple sentence: "He worked very hard. He wanted to top the scholarship exam."',
            marks: 1,
            solutionHint: 'He worked very hard to top the scholarship exam.',
          },
          {
            qNo: '2',
            prompt: 'Write a paragraph (100 words) describing the process of preparing hand sanitizer or ORS solution at home using flow-chart points.',
            marks: 5,
            solutionHint: 'Use passive voice and sequence linkers (First, Next, Then, Finally) describing boiled cooled water, measured salt and sugar, stirring cleanly, and safe storage.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2019-lang',
    year: 2019,
    subject: 'First Language',
    paperCode: 'FL-10-2019-A',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Prose Interpretation', 'Compound Words', 'Dialogue Writing', 'Literary Appreciation'],
    generalInstructions: ['Use standard formal register in essays and dialogues.'],
    sections: [
      {
        sectionTitle: 'Section A — Literature & Composition',
        instructions: 'Answer thoughtfully.',
        questions: [
          {
            qNo: '1',
            prompt: 'Write a short dialogue between two Class 10 friends discussing how to balance mock tests with daily textbook revision.',
            marks: 5,
            solutionHint: 'Include greeting, concrete study-schedule tips (morning concept review + timed weekend mock papers + error log), and encouraging closing.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2018-math',
    year: 2018,
    subject: 'Mathematics',
    paperCode: 'MTH-10-2018-B',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Variation', 'Tangents to Circle', 'Sphere Volume', 'Mean & Median'],
    generalInstructions: ['Show all intermediate calculations.'],
    sections: [
      {
        sectionTitle: 'Section A — Algebra & Statistics',
        instructions: 'Answer all.',
        questions: [
          {
            qNo: '1',
            prompt: 'If x ∝ yz and y ∝ zx, show that z is a non-zero constant (given x, y, z ≠ 0).',
            marks: 2,
            solutionHint: 'x = k₁yz and y = k₂zx ⇒ x = k₁k₂zx² ⇒ z = 1/(k₁k₂x)... Wait: substitute y into x: x = k₁(k₂zx)z = k₁k₂xz² ⇒ z² = 1/(k₁k₂), hence z is a non-zero constant!',
          },
          {
            qNo: '2',
            prompt: 'Find the arithmetic mean of the first 10 positive odd integers.',
            marks: 2,
            solutionHint: 'Sum of first n odd numbers = n² = 100. Mean = 100 / 10 = 10.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2026-phy',
    year: 2026,
    subject: 'Physical Science',
    paperCode: 'PHY-10-2026-A',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Thermal Expansion', 'Electromagnetism', 'Ionic vs Covalent Bonds', 'Electrolysis'],
    generalInstructions: ['Draw circuit diagrams using standard symbols.'],
    sections: [
      {
        sectionTitle: 'Group A — Electricity & Bonding',
        instructions: 'Answer cleanly.',
        questions: [
          {
            qNo: '1',
            prompt: 'Show the electron-dot structure of Methane (CH₄) and state why covalent compounds generally have low melting points.',
            marks: 3,
            solutionHint: 'Carbon shares 4 valence electrons with 4 H atoms. Weak intermolecular (van der Waals) forces between neutral molecules require little thermal energy to overcome.',
          },
        ],
      },
    ],
  },
  {
    id: 'pyq-2024-eng',
    year: 2024,
    subject: 'English',
    paperCode: 'ENG-10-2024-B',
    boardExam: 'Class 10 Board Final',
    totalMarks: 90,
    duration: '3h 15m',
    topicsCovered: ['Cloze Vocabulary', 'Transformation of Sentences', 'Biography Writing'],
    generalInstructions: ['Check tense consistency throughout.'],
    sections: [
      {
        sectionTitle: 'Section A — Grammar & Biography',
        instructions: 'Complete both tasks.',
        questions: [
          {
            qNo: '1',
            prompt: 'Rewrite using "No sooner... than": "As soon as the bell rang, the students entered the examination hall."',
            marks: 1,
            solutionHint: 'No sooner did the bell ring than the students entered the examination hall.',
          },
          {
            qNo: '2',
            prompt: 'Write a short biography of Dr. A.P.J. Abdul Kalam (120 words) highlighting his early life, aerospace work, presidency, and inspiration to students.',
            marks: 5,
            solutionHint: 'Cover birth in Rameswaram (1931), ISRO/DRDO missile program, 11th President of India (2002–2007), and Wings of Fire / youth mentorship.',
          },
        ],
      },
    ],
  },
];
