export const SUBJECT_TOPICS = {
  Physics: [
    { id: "p1", topic: "Motion and Laws of Motion", chapter: 1, description: "Newton's laws, velocity, acceleration, and force", estimatedTime: "3 hours" },
    { id: "p2", topic: "Work, Energy and Power", chapter: 2, description: "Conservation of energy, work-energy theorem", estimatedTime: "2.5 hours" },
    { id: "p3", topic: "Gravitation", chapter: 3, description: "Universal gravitation, Kepler's laws, orbital motion", estimatedTime: "2 hours" },
    { id: "p4", topic: "Waves and Sound", chapter: 4, description: "Wave properties, sound propagation, resonance", estimatedTime: "2.5 hours" },
    { id: "p5", topic: "Light — Reflection and Refraction", chapter: 5, description: "Mirror and lens formulas, Snell's law", estimatedTime: "3 hours" },
    { id: "p6", topic: "Electricity and Magnetism", chapter: 6, description: "Ohm's law, circuits, magnetic fields", estimatedTime: "3.5 hours" },
    { id: "p7", topic: "Modern Physics", chapter: 7, description: "Atoms, radioactivity, nuclear energy basics", estimatedTime: "2 hours" },
  ],
  Maths: [
    { id: "m1", topic: "Real Numbers and Polynomials", chapter: 1, description: "Number systems, polynomial operations and factoring", estimatedTime: "2.5 hours" },
    { id: "m2", topic: "Linear Equations", chapter: 2, description: "Solving systems of linear equations graphically and algebraically", estimatedTime: "2 hours" },
    { id: "m3", topic: "Quadratic Equations", chapter: 3, description: "Quadratic formula, discriminant, nature of roots", estimatedTime: "2.5 hours" },
    { id: "m4", topic: "Arithmetic Progressions", chapter: 4, description: "nth term, sum of AP, real-world applications", estimatedTime: "2 hours" },
    { id: "m5", topic: "Triangles and Coordinate Geometry", chapter: 5, description: "Similarity, congruence, distance and section formulas", estimatedTime: "3 hours" },
    { id: "m6", topic: "Trigonometry", chapter: 6, description: "Ratios, identities, heights and distances", estimatedTime: "3 hours" },
    { id: "m7", topic: "Circles and Constructions", chapter: 7, description: "Tangents, areas, geometric constructions", estimatedTime: "2.5 hours" },
    { id: "m8", topic: "Statistics and Probability", chapter: 8, description: "Mean, median, mode, probability of events", estimatedTime: "2 hours" },
  ],
  Chemistry: [
    { id: "c1", topic: "Chemical Reactions and Equations", chapter: 1, description: "Balancing equations, types of reactions", estimatedTime: "2 hours" },
    { id: "c2", topic: "Acids, Bases and Salts", chapter: 2, description: "pH scale, neutralization, indicators", estimatedTime: "2.5 hours" },
    { id: "c3", topic: "Metals and Non-metals", chapter: 3, description: "Reactivity series, extraction, corrosion", estimatedTime: "2 hours" },
    { id: "c4", topic: "Carbon and its Compounds", chapter: 4, description: "Organic chemistry basics, hydrocarbons", estimatedTime: "3 hours" },
    { id: "c5", topic: "Periodic Classification of Elements", chapter: 5, description: "Periodic table trends, groups and periods", estimatedTime: "2 hours" },
  ],
  Biology: [
    { id: "b1", topic: "Life Processes", chapter: 1, description: "Nutrition, respiration, transportation, excretion", estimatedTime: "3 hours" },
    { id: "b2", topic: "Control and Coordination", chapter: 2, description: "Nervous system, hormones, plant responses", estimatedTime: "2.5 hours" },
    { id: "b3", topic: "Reproduction", chapter: 3, description: "Asexual and sexual reproduction in organisms", estimatedTime: "2.5 hours" },
    { id: "b4", topic: "Heredity and Evolution", chapter: 4, description: "Genetics, natural selection, speciation", estimatedTime: "3 hours" },
    { id: "b5", topic: "Our Environment", chapter: 5, description: "Ecosystems, food chains, biodiversity", estimatedTime: "2 hours" },
  ],
  History: [
    { id: "h1", topic: "The Rise of Nationalism in Europe", chapter: 1, description: "French Revolution impact, nation-states formation", estimatedTime: "2.5 hours" },
    { id: "h2", topic: "Nationalism in India", chapter: 2, description: "Independence movement, Gandhi, Civil Disobedience", estimatedTime: "3 hours" },
    { id: "h3", topic: "The Making of a Global World", chapter: 3, description: "Trade routes, colonialism, globalization", estimatedTime: "2 hours" },
    { id: "h4", topic: "The Age of Industrialisation", chapter: 4, description: "Industrial revolution, factory systems", estimatedTime: "2 hours" },
    { id: "h5", topic: "Print Culture and the Modern World", chapter: 5, description: "History of printing, censorship, literacy", estimatedTime: "2 hours" },
  ],
  English: [
    { id: "e1", topic: "Reading Comprehension", chapter: 1, description: "Passage analysis, inference, vocabulary in context", estimatedTime: "2 hours" },
    { id: "e2", topic: "Creative Writing", chapter: 2, description: "Essays, letters, stories, articles", estimatedTime: "3 hours" },
    { id: "e3", topic: "Grammar and Usage", chapter: 3, description: "Tenses, voice, reported speech, clauses", estimatedTime: "2.5 hours" },
    { id: "e4", topic: "Poetry Analysis", chapter: 4, description: "Literary devices, themes, interpretation", estimatedTime: "2 hours" },
    { id: "e5", topic: "Prose and Drama", chapter: 5, description: "Character analysis, plot, themes", estimatedTime: "2.5 hours" },
  ],
};

export const ALL_SUBJECTS = ["Maths", "Physics", "Chemistry", "Biology", "History", "English"];

export const SUBJECT_COLORS = {
  Maths: { bg: "bg-blue-500", light: "bg-blue-50", text: "text-blue-700", border: "border-blue-200" },
  Physics: { bg: "bg-purple-500", light: "bg-purple-50", text: "text-purple-700", border: "border-purple-200" },
  Chemistry: { bg: "bg-orange-500", light: "bg-orange-50", text: "text-orange-700", border: "border-orange-200" },
  Biology: { bg: "bg-green-500", light: "bg-green-50", text: "text-green-700", border: "border-green-200" },
  History: { bg: "bg-amber-500", light: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  English: { bg: "bg-pink-500", light: "bg-pink-50", text: "text-pink-700", border: "border-pink-200" },
};