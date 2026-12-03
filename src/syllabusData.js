
export const EXAMS = [
  { id: "TG_IPE", name: "TG IPE" },
  { id: "AP_IPE", name: "AP IPE" },
  { id: "TG_EAPCET", name: "TG EAPCET" },
  { id: "AP_EAPCET", name: "AP EAPCET" },
  { id: "JEE_MAIN", name: "JEE Main" },
  { id: "JEE_ADVANCED", name: "JEE Advanced" },
];

export const YEARS = [
  { id: "1st Year", name: "1st Year" },
  { id: "2nd Year", name: "2nd Year" },
];

export const SUBJECTS = [
  { id: "Mathematics", name: "Mathematics" },
];

// Common Mathematics chapter hierarchy.
// Topics and subtopics can be expanded as per the latest official syllabus.

const firstYear = [
  {
    chapter: "Functions",
    topics: [
      { topic: "Types of Functions", subtopics: ["One-One Functions", "Many-One Functions", "Onto Functions", "Into Functions"] },
      { topic: "Composition of Functions", subtopics: ["Composite Functions", "Properties of Composition"] },
      { topic: "Inverse Functions", subtopics: ["Inverse of a Function", "Existence of Inverse"] },
    ],
  },
  {
    chapter: "Mathematical Induction",
    topics: [
      { topic: "Principle of Mathematical Induction", subtopics: ["Basic Principle", "Verification of Identities", "Divisibility Problems"] },
    ],
  },
  {
    chapter: "Matrices",
    topics: [
      { topic: "Types of Matrices", subtopics: ["Row Matrix", "Column Matrix", "Square Matrix", "Diagonal Matrix", "Scalar Matrix", "Identity Matrix", "Zero Matrix"] },
      { topic: "Matrix Operations", subtopics: ["Addition", "Subtraction", "Scalar Multiplication", "Matrix Multiplication"] },
      { topic: "Transpose", subtopics: ["Transpose of a Matrix", "Properties of Transpose"] },
      { topic: "Determinants", subtopics: ["Evaluation", "Properties", "Minors and Cofactors"] },
      { topic: "Inverse of a Matrix", subtopics: ["Adjoint", "Inverse by Adjoint Method", "Solving Linear Equations"] },
    ],
  },
  {
    chapter: "Addition of Vectors",
    topics: [
      { topic: "Vectors", subtopics: ["Scalar and Vector Quantities", "Position Vector", "Magnitude", "Direction"] },
      { topic: "Vector Addition", subtopics: ["Triangle Law", "Parallelogram Law", "Polygon Law"] },
      { topic: "Resolution of Vectors", subtopics: ["Components", "Unit Vectors"] },
    ],
  },
  {
    chapter: "Product of Vectors",
    topics: [
      { topic: "Scalar Product", subtopics: ["Dot Product", "Properties", "Angle Between Vectors"] },
      { topic: "Vector Product", subtopics: ["Cross Product", "Properties", "Area of Triangle", "Area of Parallelogram"] },
    ],
  },
  {
    chapter: "Trigonometric Ratios",
    topics: [
      { topic: "Trigonometric Functions", subtopics: ["Sine", "Cosine", "Tangent", "Cotangent", "Secant", "Cosecant"] },
      { topic: "Trigonometric Identities", subtopics: ["Basic Identities", "Allied Angles", "Compound Angles"] },
      { topic: "Transformations", subtopics: ["Sum to Product", "Product to Sum"] },
    ],
  },
  {
    chapter: "Trigonometric Equations",
    topics: [
      { topic: "General Solutions", subtopics: ["Sine Equations", "Cosine Equations", "Tangent Equations"] },
      { topic: "Multiple and Submultiple Angles", subtopics: ["Double Angles", "Triple Angles", "Half Angles"] },
    ],
  },
  {
    chapter: "Inverse Trigonometric Functions",
    topics: [
      { topic: "Inverse Functions", subtopics: ["Principal Values", "Domain and Range"] },
      { topic: "Properties", subtopics: ["Standard Identities", "Simplification"] },
    ],
  },
  {
    chapter: "Hyperbolic Functions",
    topics: [
      { topic: "Hyperbolic Ratios", subtopics: ["Sinh", "Cosh", "Tanh", "Sech", "Cosech", "Coth"] },
      { topic: "Identities", subtopics: ["Basic Identities", "Properties"] },
    ],
  },
  {
    chapter: "Properties of Triangles",
    topics: [
      { topic: "Sine Rule", subtopics: ["Extended Sine Rule", "Applications"] },
      { topic: "Cosine Rule", subtopics: ["Cosine Formula", "Applications"] },
      { topic: "Area and Inradius", subtopics: ["Area Formulae", "Circumradius", "Inradius"] },
    ],
  },
  {
    chapter: "Locus",
    topics: [
      { topic: "Locus of a Point", subtopics: ["Basic Concepts", "Cartesian Equation"] },
    ],
  },
  {
    chapter: "Transformation of Axes",
    topics: [
      { topic: "Translation of Axes", subtopics: ["Shifting of Origin", "New Coordinates"] },
      { topic: "Rotation of Axes", subtopics: ["Rotation Formulae", "Elimination of XY Term"] },
    ],
  },
  {
    chapter: "Straight Lines",
    topics: [
      { topic: "Forms of Straight Lines", subtopics: ["Slope Form", "Point-Slope Form", "Two-Point Form", "Intercept Form", "Normal Form"] },
      { topic: "Angle Between Lines", subtopics: ["Parallel Lines", "Perpendicular Lines"] },
      { topic: "Distance", subtopics: ["Point to Line", "Distance Between Parallel Lines"] },
    ],
  },
  {
    chapter: "Pair of Straight Lines",
    topics: [
      { topic: "Combined Equation", subtopics: ["Homogeneous Equations", "Pair of Lines Through Origin"] },
      { topic: "Angle Between Pair of Lines", subtopics: ["Real and Distinct Lines", "Coincident Lines", "Perpendicular Lines"] },
    ],
  },
  {
    chapter: "Three Dimensional Coordinates",
    topics: [
      { topic: "Coordinates in 3D", subtopics: ["Distance Formula", "Section Formula", "Direction Cosines"] },
      { topic: "Direction Ratios", subtopics: ["Direction Ratios", "Relation Between Direction Cosines"] },
    ],
  },
  {
    chapter: "Limits and Continuity",
    topics: [
      { topic: "Limits", subtopics: ["Algebraic Limits", "Trigonometric Limits", "Standard Limits", "Limits at Infinity"] },
      { topic: "Continuity", subtopics: ["Continuity at a Point", "Types of Discontinuity"] },
    ],
  },
  {
    chapter: "Differentiation",
    topics: [
      { topic: "Basic Differentiation", subtopics: ["First Principle", "Power Rule", "Constant Rule"] },
      { topic: "Rules of Differentiation", subtopics: ["Product Rule", "Quotient Rule", "Chain Rule"] },
      { topic: "Derivatives of Functions", subtopics: ["Trigonometric", "Exponential", "Logarithmic", "Inverse Trigonometric"] },
    ],
  },
  {
    chapter: "Applications of Derivatives",
    topics: [
      { topic: "Tangents and Normals", subtopics: ["Equation of Tangent", "Equation of Normal"] },
      { topic: "Increasing and Decreasing Functions", subtopics: ["Monotonicity", "Intervals"] },
      { topic: "Maxima and Minima", subtopics: ["Local Maximum", "Local Minimum", "Optimization"] },
    ],
  },
];

const secondYear = [
  {
    chapter: "Complex Numbers",
    topics: [
      { topic: "Algebra of Complex Numbers", subtopics: ["Real and Imaginary Parts", "Conjugate", "Modulus", "Argument"] },
      { topic: "Geometrical Representation", subtopics: ["Argand Plane", "Polar Form"] },
      { topic: "De Moivre's Theorem", subtopics: ["Statement", "Applications", "Roots of Complex Numbers"] },
    ],
  },
  {
    chapter: "Quadratic Expressions",
    topics: [
      { topic: "Quadratic Equations", subtopics: ["Roots", "Nature of Roots", "Relation Between Roots and Coefficients"] },
      { topic: "Quadratic Expressions", subtopics: ["Maximum and Minimum", "Sign of Quadratic Expression"] },
    ],
  },
  {
    chapter: "Theory of Equations",
    topics: [
      { topic: "Polynomial Equations", subtopics: ["Roots", "Relations Between Roots and Coefficients"] },
      { topic: "Transformation of Equations", subtopics: ["Reciprocal Equations", "Formation of Equations"] },
    ],
  },
  {
    chapter: "Permutations and Combinations",
    topics: [
      { topic: "Permutations", subtopics: ["Factorial Notation", "Linear Arrangements", "Circular Permutations"] },
      { topic: "Combinations", subtopics: ["Selection", "Properties", "Identities"] },
    ],
  },
  {
    chapter: "Binomial Theorem",
    topics: [
      { topic: "Binomial Expansion", subtopics: ["Positive Integral Index", "General Term", "Middle Term"] },
      { topic: "Applications", subtopics: ["Greatest Term", "Independent Term"] },
    ],
  },
  {
    chapter: "Partial Fractions",
    topics: [
      { topic: "Types of Partial Fractions", subtopics: ["Distinct Linear Factors", "Repeated Linear Factors", "Irreducible Quadratic Factors"] },
    ],
  },
  {
    chapter: "Measures of Dispersion",
    topics: [
      { topic: "Measures", subtopics: ["Range", "Mean Deviation", "Variance", "Standard Deviation"] },
    ],
  },
  {
    chapter: "Probability",
    topics: [
      { topic: "Basic Probability", subtopics: ["Sample Space", "Events", "Classical Probability"] },
      { topic: "Conditional Probability", subtopics: ["Independent Events", "Multiplication Theorem"] },
      { topic: "Bayes Theorem", subtopics: ["Total Probability", "Bayes Formula"] },
    ],
  },
  {
    chapter: "Circles",
    topics: [
      { topic: "Circle", subtopics: ["Standard Equation", "General Equation", "Centre and Radius"] },
      { topic: "Tangents", subtopics: ["Tangent at a Point", "Length of Tangent", "Chord of Contact"] },
    ],
  },
  {
    chapter: "System of Circles",
    topics: [
      { topic: "Family of Circles", subtopics: ["Coaxial System", "Radical Axis"] },
      { topic: "Common Chords", subtopics: ["Common Chord", "Orthogonal Circles"] },
    ],
  },
  {
    chapter: "Parabola",
    topics: [
      { topic: "Standard Parabola", subtopics: ["Vertex", "Focus", "Directrix", "Latus Rectum"] },
      { topic: "Tangents and Normals", subtopics: ["Tangent Equation", "Normal Equation", "Chord of Contact"] },
    ],
  },
  {
    chapter: "Ellipse",
    topics: [
      { topic: "Standard Ellipse", subtopics: ["Major Axis", "Minor Axis", "Foci", "Eccentricity"] },
      { topic: "Tangents and Normals", subtopics: ["Tangent", "Normal", "Director Circle"] },
    ],
  },
  {
    chapter: "Hyperbola",
    topics: [
      { topic: "Standard Hyperbola", subtopics: ["Foci", "Eccentricity", "Asymptotes"] },
      { topic: "Tangents and Normals", subtopics: ["Tangent", "Normal", "Conjugate Hyperbola"] },
    ],
  },
  {
    chapter: "Integration",
    topics: [
      { topic: "Indefinite Integrals", subtopics: ["Basic Integrals", "Substitution", "Integration by Parts", "Partial Fractions"] },
      { topic: "Special Integrals", subtopics: ["Trigonometric Integrals", "Exponential Integrals", "Logarithmic Integrals"] },
    ],
  },
  {
    chapter: "Definite Integrals",
    topics: [
      { topic: "Properties of Definite Integrals", subtopics: ["Basic Properties", "Symmetry Properties"] },
      { topic: "Evaluation", subtopics: ["Using Substitution", "Using Properties"] },
    ],
  },
  {
    chapter: "Differential Equations",
    topics: [
      { topic: "Basic Concepts", subtopics: ["Order", "Degree", "Formation"] },
      { topic: "First Order Equations", subtopics: ["Variable Separable", "Homogeneous", "Linear Differential Equations"] },
    ],
  },
];

// Each exam points to its applicable year-wise syllabus.
// EAPCET and JEE use the combined two-year Mathematics syllabus.
export const SYLLABUS = {
  TG_IPE: {
    "1st Year": firstYear,
    "2nd Year": secondYear,
  },
  AP_IPE: {
    "1st Year": firstYear,
    "2nd Year": secondYear,
  },
  TG_EAPCET: {
    "1st Year": firstYear,
    "2nd Year": secondYear,
  },
  AP_EAPCET: {
    "1st Year": firstYear,
    "2nd Year": secondYear,
  },
  JEE_MAIN: {
    "1st Year": firstYear,
    "2nd Year": secondYear,
  },
  JEE_ADVANCED: {
    "1st Year": firstYear,
    "2nd Year": secondYear,
  },
};

export function getChapters(exam, year) {
  return SYLLABUS[exam]?.[year] || [];
}

export function getTopics(exam, year, chapterName) {
  const chapter = getChapters(exam, year).find(
    (item) => item.chapter === chapterName
  );
  return chapter?.topics || [];
}

export function getSubtopics(exam, year, chapterName, topicName) {
  const topic = getTopics(exam, year, chapterName).find(
    (item) => item.topic === topicName
  );
  return topic?.subtopics || [];
}
