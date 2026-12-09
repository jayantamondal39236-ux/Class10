import { FlashcardItem } from '../types';

export const FLASHCARDS: FlashcardItem[] = [
  // Physical Science (10 key terms)
  {
    id: 'fc-ps-1',
    subject: 'Physical Science',
    chapter: 'Behaviour of Gases',
    term: "Boyle's Law",
    formulaOrDate: 'P₁V₁ = P₂V₂ (at constant T and n)',
    definition:
      'At constant temperature, the volume of a fixed mass of dry gas is inversely proportional to its pressure.',
    examTip:
      'Always state "at constant temperature and fixed mass of gas"—missing either condition costs half a mark in 2-mark definitions.',
  },
  {
    id: 'fc-ps-2',
    subject: 'Physical Science',
    chapter: 'Behaviour of Gases',
    term: 'Absolute Zero Temperature',
    formulaOrDate: '−273.15 °C = 0 K',
    definition:
      'The lowest theoretically possible temperature at which the volume of an ideal gas becomes zero and molecular motion ceases.',
    examTip:
      'Convert °C to Kelvin by adding 273 before using Charles’s Law or the Ideal Gas Equation (PV = nRT).',
  },
  {
    id: 'fc-ps-3',
    subject: 'Physical Science',
    chapter: 'Light',
    term: "Snell's Law of Refraction",
    formulaOrDate: 'sin i / sin r = μ (constant)',
    definition:
      'For a given pair of media and light of a fixed colour, the ratio of the sine of the angle of incidence to the sine of the angle of refraction is constant.',
    examTip:
      'Remember to mention "for a given pair of media and light of a single wavelength/colour" so your statement is 100% board-accurate.',
  },
  {
    id: 'fc-ps-4',
    subject: 'Physical Science',
    chapter: 'Light',
    term: 'Power of a Lens (Dioptre)',
    formulaOrDate: 'P = 1 / f (f in metres)',
    definition:
      'The reciprocal of the focal length of a lens measured in metres. One dioptre (1 D) is the power of a lens whose focal length is 1 metre.',
    examTip:
      'Convex (converging) lenses have positive (+) power, while concave (diverging) lenses have negative (−) power.',
  },
  {
    id: 'fc-ps-5',
    subject: 'Physical Science',
    chapter: 'Current Electricity',
    term: "Ohm's Law",
    formulaOrDate: 'V = I × R (at constant temperature)',
    definition:
      'If temperature and physical conditions remain unchanged, the electric current flowing through a metallic conductor is directly proportional to the potential difference across its ends.',
    examTip:
      'In V–I graphs, the slope equals resistance R when V is on the Y-axis and I is on the X-axis.',
  },
  {
    id: 'fc-ps-6',
    subject: 'Physical Science',
    chapter: 'Current Electricity',
    term: "Fleming's Left-Hand Rule",
    formulaOrDate: 'Thumb = Force, Forefinger = Field, Middle = Current',
    definition:
      'If the thumb, forefinger, and middle finger of the left hand are held mutually perpendicular, with the forefinger along the magnetic field and middle finger along current, the thumb shows the direction of force on the conductor.',
    examTip:
      'Used to find the direction of motion in electric motors; do not confuse it with the Right-Hand Rule (used for generators).',
  },
  {
    id: 'fc-ps-7',
    subject: 'Physical Science',
    chapter: 'Periodic Table',
    term: 'Modern Periodic Law',
    formulaOrDate: 'Basis: Atomic Number (Z)',
    definition:
      'The physical and chemical properties of elements are periodic functions of their atomic numbers.',
    examTip:
      'Contrast clearly with Mendeleev’s Periodic Law, which was based on atomic mass rather than atomic number.',
  },
  {
    id: 'fc-ps-8',
    subject: 'Physical Science',
    chapter: 'Electrolysis',
    term: 'Electrolyte vs Non-Electrolyte',
    formulaOrDate: 'Example: Acidified H₂O vs Sugar solution',
    definition:
      'An electrolyte conducts electricity in molten or aqueous state through mobile ions and undergoes chemical decomposition; a non-electrolyte does not furnish ions and cannot conduct current.',
    examTip:
      'Always write "by movement of ions" (not electrons) when explaining electrical conduction inside an electrolyte.',
  },
  {
    id: 'fc-ps-9',
    subject: 'Physical Science',
    chapter: 'Organic Chemistry',
    term: 'Catenation',
    formulaOrDate: 'Carbon–Carbon covalent chains',
    definition:
      'The unique self-linking property of carbon atoms to form long straight chains, branched chains, or closed rings via strong covalent bonds.',
    examTip:
      'Pair catenation with tetravalency when answering why carbon forms millions of organic compounds.',
  },
  {
    id: 'fc-ps-10',
    subject: 'Physical Science',
    chapter: 'Organic Chemistry',
    term: 'Homologous Series',
    formulaOrDate: 'Successive difference = −CH₂− (14 u)',
    definition:
      'A family of organic compounds having the same functional group and general formula, where successive members differ by a −CH₂− group.',
    examTip:
      'State two key traits for 2-mark questions: same chemical properties and gradual change in physical properties like boiling point.',
  },

  // Life Science (10 key terms)
  {
    id: 'fc-ls-1',
    subject: 'Life Science',
    chapter: 'Control & Coordination',
    term: 'Auxin (Plant Hormone)',
    formulaOrDate: 'Indole-3-acetic acid (IAA)',
    definition:
      'A growth-promoting phytohormone synthesized at shoot tips that controls phototropism, cell elongation, and apical dominance.',
    examTip:
      'Mention that auxin moves toward the shaded side of a stem, causing faster cell elongation there so the shoot bends toward light.',
  },
  {
    id: 'fc-ls-2',
    subject: 'Life Science',
    chapter: 'Control & Coordination',
    term: 'Reflex Arc',
    formulaOrDate: 'Receptor → Sensory → Interneuron → Motor → Effector',
    definition:
      'The neural pathway taken by nerve impulses during an involuntary, rapid reflex action coordinated by the spinal cord.',
    examTip:
      'Writing the 5-step sequence cleanly in order guarantees full marks on reflex-action questions.',
  },
  {
    id: 'fc-ls-3',
    subject: 'Life Science',
    chapter: 'Control & Coordination',
    term: 'Insulin & Glucagon Balance',
    formulaOrDate: 'Islets of Langerhans (Pancreas)',
    definition:
      'Insulin lowers blood glucose by converting excess glucose to glycogen in liver and muscles; glucagon raises blood glucose when levels drop.',
    examTip:
      'Hyposecretion of insulin causes Diabetes Mellitus (high blood sugar and sugar in urine).',
  },
  {
    id: 'fc-ls-4',
    subject: 'Life Science',
    chapter: 'Continuity of Life',
    term: 'Mitosis vs Meiosis',
    formulaOrDate: 'Equational (2n → 2n) vs Reductional (2n → n)',
    definition:
      'Mitosis produces two genetically identical diploid daughter cells for growth and repair; meiosis produces four haploid gametes with genetic variation.',
    examTip:
      'Remember that crossing over occurs during Pachytene of Prophase I in meiosis—a very frequent 1-mark MCQ.',
  },
  {
    id: 'fc-ls-5',
    subject: 'Life Science',
    chapter: 'Continuity of Life',
    term: 'Crossing Over',
    formulaOrDate: 'Prophase I (Meiosis)',
    definition:
      'The exchange of chromosomal segments between non-sister chromatids of homologous chromosomes, producing new genetic combinations.',
    examTip:
      'Clearly write "non-sister chromatids of homologous chromosomes" to earn full credit.',
  },
  {
    id: 'fc-ls-6',
    subject: 'Life Science',
    chapter: 'Heredity',
    term: "Mendel's Law of Segregation",
    formulaOrDate: 'Monohybrid F₂ Phenotype = 3 : 1',
    definition:
      'During gamete formation, the two alleles of a gene separate cleanly from each other so each gamete receives only one allele.',
    examTip:
      'Distinguish carefully between F₂ phenotypic ratio (3:1) and F₂ genotypic ratio (1:2:1) in a monohybrid cross.',
  },
  {
    id: 'fc-ls-7',
    subject: 'Life Science',
    chapter: 'Evolution & Adaptation',
    term: 'Natural Selection (Darwinism)',
    formulaOrDate: 'Survival of the Fittest',
    definition:
      'The evolutionary process where organisms with favourable heritable variations survive better in the struggle for existence and leave more offspring.',
    examTip:
      'Connect Struggle for Existence → Favourable Variation → Natural Selection → Origin of New Species.',
  },
  {
    id: 'fc-ls-8',
    subject: 'Life Science',
    chapter: 'Evolution & Adaptation',
    term: 'Homologous vs Analogous Organs',
    formulaOrDate: 'Divergent vs Convergent Evolution',
    definition:
      'Homologous organs share a common origin and basic structure with different functions (e.g., human arm and bird wing); analogous organs have different origins but perform the same function (e.g., butterfly wing and bird wing).',
    examTip:
      'Give one clear plant or animal example for each pair when answering 2-mark comparison questions.',
  },
  {
    id: 'fc-ls-9',
    subject: 'Life Science',
    chapter: 'Environment & Resources',
    term: 'Eutrophication',
    formulaOrDate: 'Excess Nitrates & Phosphates → Algal Bloom',
    definition:
      'Nutrient enrichment of water bodies by agricultural runoff and sewage, causing dense algal blooms that deplete dissolved oxygen and kill aquatic life.',
    examTip:
      'Highlight "increase in BOD (Biochemical Oxygen Demand) and drop in dissolved oxygen" for examiner bonus clarity.',
  },
  {
    id: 'fc-ls-10',
    subject: 'Life Science',
    chapter: 'Environment & Resources',
    term: 'Biodiversity Hotspot',
    formulaOrDate: 'India has 4 hotspots (e.g., Eastern Himalaya, Western Ghats)',
    definition:
      'A biogeographic region with exceptionally high species richness and endemic species that is facing severe habitat threat.',
    examTip:
      'Both "high endemism" and "active threat of habitat loss" are mandatory criteria in the definition.',
  },

  // History (10 key terms)
  {
    id: 'fc-hi-1',
    subject: 'History',
    chapter: 'Ideas of History',
    term: 'New Social History',
    formulaOrDate: '1960s–1970s ("History from Below")',
    definition:
      'A modern historiographical approach that shifts focus from kings, battles, and elites to everyday life, peasants, women, workers, and cultural practices.',
    examTip:
      'Mention "History from Below" and ordinary people’s lived experience to score full marks in 2-mark answers.',
  },
  {
    id: 'fc-hi-2',
    subject: 'History',
    chapter: 'Reform & Characteristics',
    term: "Wood's Despatch",
    formulaOrDate: '1854 (Charles Wood)',
    definition:
      'A landmark British education policy that recommended a graded system of schools, vernacular primary schooling, female education, and universities in Calcutta, Bombay, and Madras.',
    examTip:
      'Often called the "Magna Carta of English Education in India"—great keyword for 1-mark and 2-mark questions.',
  },
  {
    id: 'fc-hi-3',
    subject: 'History',
    chapter: 'Reform & Characteristics',
    term: 'Brahma Samaj',
    formulaOrDate: 'Founded 1828 (Raja Rammohan Roy)',
    definition:
      'A socio-religious reform movement promoting monotheism, opposing idolatry, caste discrimination, and Sati, and championing modern education and women’s rights.',
    examTip:
      'Note the progression: Atmiya Sabha (1815) → Brahma Sabha (1828) → Brahma Samaj (1830).',
  },
  {
    id: 'fc-hi-4',
    subject: 'History',
    chapter: 'Resistance & Rebellion',
    term: 'Santhal Rebellion (Hul)',
    formulaOrDate: '1855–1856 (Sidhu & Kanhu Murmu)',
    definition:
      'A major tribal uprising in the Damin-i-Koh region against oppressive moneylenders (mahajans), zamindars, and British revenue officials.',
    examTip:
      'Remember "Damin-i-Koh" and leaders Sidhu, Kanhu, Chand, and Bhairav for short-answer questions.',
  },
  {
    id: 'fc-hi-5',
    subject: 'History',
    chapter: 'Resistance & Rebellion',
    term: 'Indigo Revolt (Nil Vidroha)',
    formulaOrDate: '1859–1860 (Nadia & Bengal)',
    definition:
      'A widespread peasant movement in Bengal refusing forced indigo cultivation under exploitative advances (dadon) from European planters.',
    examTip:
      'Link Harish Chandra Mukherjee (Hindoo Patriot) and Dinabandhu Mitra (Nil Darpan) to show educated middle-class support.',
  },
  {
    id: 'fc-hi-6',
    subject: 'History',
    chapter: 'Early National Consciousness',
    term: "Queen's Proclamation",
    formulaOrDate: '1 November 1858 (Allahabad)',
    definition:
      'The royal declaration after the Revolt of 1857 transferring India’s administration from the East India Company directly to the British Crown.',
    examTip:
      'Lord Canning became the first Viceroy of India, and the Doctrine of Lapse was formally abandoned.',
  },
  {
    id: 'fc-hi-7',
    subject: 'History',
    chapter: 'Early National Consciousness',
    term: 'Ilbert Bill Controversy',
    formulaOrDate: '1883 (Lord Ripon)',
    definition:
      'A bill proposed to allow senior Indian magistrates to try European British subjects; fierce European backlash exposed racial inequality and accelerated nationalist unity.',
    examTip:
      'Explain how this controversy directly inspired the need for an all-India organization like the Indian National Congress (1885).',
  },
  {
    id: 'fc-hi-8',
    subject: 'History',
    chapter: 'Early National Consciousness',
    term: 'Bangabhasha Prakashika Sabha',
    formulaOrDate: '1836 (Calcutta)',
    definition:
      'Considered the earliest political association in Bengal, formed by associates of Rammohan Roy to discuss government policies, taxation, and public welfare.',
    examTip:
      'Remember the year 1836—frequently tested as the first political organization before the Landholders’ Society (1838).',
  },
  {
    id: 'fc-hi-9',
    subject: 'History',
    chapter: 'Alternative Initiatives',
    term: 'Printing Press & Barnaparichay',
    formulaOrDate: '1855 (Ishwar Chandra Vidyasagar)',
    definition:
      'The growth of Bengali printing presses in Serampore and Battala standardized Bengali prose and enabled affordable primers like Vidyasagar’s Barnaparichay to spread mass literacy.',
    examTip:
      'Connect Upendrakishore Raychaudhuri (U. Ray & Sons) to technical advances in halftone block printing in Bengal.',
  },
  {
    id: 'fc-hi-10',
    subject: 'History',
    chapter: 'Post-Independence India',
    term: 'Instrument of Accession & Integration',
    formulaOrDate: '1947–1949 (Sardar Vallabhbhai Patel & V. P. Menon)',
    definition:
      'The diplomatic and constitutional integration of over 560 princely states into the Indian Union using the Instrument of Accession.',
    examTip:
      'Know the three special integration cases: Junagadh (plebiscite), Hyderabad (Operation Polo), and Kashmir (Instrument of Accession).',
  },
];
