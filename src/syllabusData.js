
export const EXAMS = [
  { id: "TG_IPE", name: "TG IPE" },
  { id: "AP_IPE", name: "AP IPE" },
  { id: "TG_EAPCET", name: "TG EAPCET" },
  { id: "AP_EAPCET", name: "AP EAPCET" },
  { id: "JEE_MAIN", name: "JEE Main" },
  { id: "JEE_ADVANCED", name: "JEE Advanced" },
];

export const SUBJECTS = [
  { id: "Mathematics", name: "Mathematics" },
];

const makeChapter = (chapter, topics) => ({
  chapter,
  topics: topics.map(([topic, subtopics]) => ({
    topic,
    subtopics,
  })),
});

const intermediate = [
  makeChapter("Functions", [
    ["Types of Functions", ["One-One", "Many-One", "Onto", "Into", "Bijective"]],
    ["Composition of Functions", ["Composite Functions", "Properties of Composition"]],
    ["Inverse Functions", ["Inverse of a Function", "Existence of Inverse"]],
  ]),
  makeChapter("Mathematical Induction", [
    ["Principle of Mathematical Induction", ["Basic Principle", "Verification of Identities", "Divisibility Problems"]],
  ]),
  makeChapter("Matrices", [
    ["Types of Matrices", ["Row", "Column", "Square", "Diagonal", "Scalar", "Identity", "Zero Matrix"]],
    ["Matrix Operations", ["Addition", "Subtraction", "Scalar Multiplication", "Matrix Multiplication"]],
    ["Transpose", ["Transpose of a Matrix", "Properties of Transpose"]],
    ["Determinants", ["Evaluation", "Properties", "Minors", "Cofactors"]],
    ["Inverse of a Matrix", ["Adjoint", "Inverse by Adjoint Method", "Solving Linear Equations"]],
  ]),
  makeChapter("Addition of Vectors", [
    ["Vectors", ["Scalar and Vector Quantities", "Position Vector", "Magnitude", "Direction"]],
    ["Vector Addition", ["Triangle Law", "Parallelogram Law", "Polygon Law"]],
    ["Resolution of Vectors", ["Components", "Unit Vectors"]],
  ]),
  makeChapter("Product of Vectors", [
    ["Scalar Product", ["Dot Product", "Properties", "Angle Between Vectors"]],
    ["Vector Product", ["Cross Product", "Properties", "Area of Triangle", "Area of Parallelogram"]],
  ]),
  makeChapter("Complex Numbers", [
    ["Algebra of Complex Numbers", ["Real Part", "Imaginary Part", "Conjugate", "Modulus", "Argument"]],
    ["Geometrical Representation", ["Argand Plane", "Polar Form"]],
    ["De Moivre's Theorem", ["Statement", "Applications", "Roots of Complex Numbers"]],
  ]),
  makeChapter("Quadratic Expressions", [
    ["Quadratic Equations", ["Roots", "Nature of Roots", "Relation Between Roots and Coefficients"]],
    ["Quadratic Expressions", ["Maximum", "Minimum", "Sign of Quadratic Expression"]],
  ]),
  makeChapter("Theory of Equations", [
    ["Polynomial Equations", ["Roots", "Relations Between Roots and Coefficients"]],
    ["Transformation of Equations", ["Reciprocal Equations", "Formation of Equations"]],
  ]),
  makeChapter("Permutations and Combinations", [
    ["Permutations", ["Factorial Notation", "Linear Arrangements", "Circular Permutations"]],
    ["Combinations", ["Selection", "Properties", "Identities"]],
  ]),
  makeChapter("Binomial Theorem", [
    ["Binomial Expansion", ["Positive Integral Index", "General Term", "Middle Term"]],
    ["Applications", ["Greatest Term", "Independent Term"]],
  ]),
  makeChapter("Partial Fractions", [
    ["Types of Partial Fractions", ["Distinct Linear Factors", "Repeated Linear Factors", "Irreducible Quadratic Factors"]],
  ]),
  makeChapter("Sequences and Series", [
    ["Sequences", ["Arithmetic Progression", "Geometric Progression", "Harmonic Progression"]],
    ["Series", ["Sum of AP", "Sum of GP", "Special Series"]],
  ]),
  makeChapter("Trigonometric Ratios", [
    ["Trigonometric Functions", ["Sine", "Cosine", "Tangent", "Cotangent", "Secant", "Cosecant"]],
    ["Trigonometric Identities", ["Basic Identities", "Allied Angles", "Compound Angles"]],
    ["Transformations", ["Sum to Product", "Product to Sum"]],
  ]),
  makeChapter("Trigonometric Equations", [
    ["General Solutions", ["Sine Equations", "Cosine Equations", "Tangent Equations"]],
    ["Multiple and Submultiple Angles", ["Double Angles", "Triple Angles", "Half Angles"]],
  ]),
  makeChapter("Inverse Trigonometric Functions", [
    ["Inverse Functions", ["Principal Values", "Domain", "Range"]],
    ["Properties", ["Standard Identities", "Simplification"]],
  ]),
  makeChapter("Hyperbolic Functions", [
    ["Hyperbolic Ratios", ["Sinh", "Cosh", "Tanh", "Sech", "Cosech", "Coth"]],
    ["Identities", ["Basic Identities", "Properties"]],
  ]),
  makeChapter("Properties of Triangles", [
    ["Sine Rule", ["Extended Sine Rule", "Applications"]],
    ["Cosine Rule", ["Cosine Formula", "Applications"]],
    ["Area and Radii", ["Area Formulae", "Circumradius", "Inradius"]],
  ]),
  makeChapter("Locus", [
    ["Locus of a Point", ["Basic Concepts", "Cartesian Equation"]],
  ]),
  makeChapter("Transformation of Axes", [
    ["Translation of Axes", ["Shifting of Origin", "New Coordinates"]],
    ["Rotation of Axes", ["Rotation Formulae", "Elimination of XY Term"]],
  ]),
  makeChapter("Straight Lines", [
    ["Forms of Straight Lines", ["Slope Form", "Point-Slope Form", "Two-Point Form", "Intercept Form", "Normal Form"]],
    ["Angle Between Lines", ["Parallel Lines", "Perpendicular Lines"]],
    ["Distance", ["Point to Line", "Distance Between Parallel Lines"]],
  ]),
  makeChapter("Pair of Straight Lines", [
    ["Combined Equation", ["Homogeneous Equations", "Pair of Lines Through Origin"]],
    ["Angle Between Pair of Lines", ["Real and Distinct", "Coincident", "Perpendicular"]],
  ]),
  makeChapter("Three Dimensional Geometry", [
    ["Coordinates in 3D", ["Distance Formula", "Section Formula"]],
    ["Direction Ratios and Cosines", ["Direction Ratios", "Direction Cosines", "Relations"]],
    ["Lines and Planes", ["Equation of a Line", "Equation of a Plane"]],
  ]),
  makeChapter("Limits and Continuity", [
    ["Limits", ["Algebraic Limits", "Trigonometric Limits", "Standard Limits", "Limits at Infinity"]],
    ["Continuity", ["Continuity at a Point", "Types of Discontinuity"]],
  ]),
  makeChapter("Differentiation", [
    ["Basic Differentiation", ["First Principle", "Power Rule", "Constant Rule"]],
    ["Rules of Differentiation", ["Product Rule", "Quotient Rule", "Chain Rule"]],
    ["Derivatives of Functions", ["Trigonometric", "Exponential", "Logarithmic", "Inverse Trigonometric"]],
  ]),
  makeChapter("Applications of Derivatives", [
    ["Tangents and Normals", ["Equation of Tangent", "Equation of Normal"]],
    ["Increasing and Decreasing Functions", ["Monotonicity", "Intervals"]],
    ["Maxima and Minima", ["Local Maximum", "Local Minimum", "Optimization"]],
  ]),
  makeChapter("Integration", [
    ["Indefinite Integrals", ["Basic Integrals", "Substitution", "Integration by Parts", "Partial Fractions"]],
    ["Special Integrals", ["Trigonometric Integrals", "Exponential Integrals", "Logarithmic Integrals"]],
    ["Definite Integrals", ["Properties", "Symmetry", "Evaluation"]],
  ]),
  makeChapter("Differential Equations", [
    ["Basic Concepts", ["Order", "Degree", "Formation"]],
    ["First Order Equations", ["Variable Separable", "Homogeneous", "Linear Differential Equations"]],
  ]),
  makeChapter("Probability", [
    ["Basic Probability", ["Sample Space", "Events", "Classical Probability"]],
    ["Conditional Probability", ["Independent Events", "Multiplication Theorem"]],
    ["Bayes Theorem", ["Total Probability", "Bayes Formula"]],
  ]),
  makeChapter("Statistics", [
    ["Measures of Dispersion", ["Range", "Mean Deviation", "Variance", "Standard Deviation"]],
  ]),
  makeChapter("Circles", [
    ["Circle", ["Standard Equation", "General Equation", "Centre and Radius"]],
    ["Tangents", ["Tangent at a Point", "Length of Tangent", "Chord of Contact"]],
  ]),
  makeChapter("System of Circles", [
    ["Family of Circles", ["Coaxial System", "Radical Axis"]],
    ["Common Chords", ["Common Chord", "Orthogonal Circles"]],
  ]),
  makeChapter("Parabola", [
    ["Standard Parabola", ["Vertex", "Focus", "Directrix", "Latus Rectum"]],
    ["Tangents and Normals", ["Tangent Equation", "Normal Equation", "Chord of Contact"]],
  ]),
  makeChapter("Ellipse", [
    ["Standard Ellipse", ["Major Axis", "Minor Axis", "Foci", "Eccentricity"]],
    ["Tangents and Normals", ["Tangent", "Normal", "Director Circle"]],
  ]),
  makeChapter("Hyperbola", [
    ["Standard Hyperbola", ["Foci", "Eccentricity", "Asymptotes"]],
    ["Tangents and Normals", ["Tangent", "Normal", "Conjugate Hyperbola"]],
  ]),
];

const jeeMain = [
  makeChapter("Sets, Relations and Functions", [
    ["Sets", ["Types of Sets", "Operations on Sets", "Venn Diagrams"]],
    ["Relations", ["Types of Relations", "Equivalence Relations"]],
    ["Functions", ["Types of Functions", "Composition", "Inverse"]],
  ]),
  makeChapter("Complex Numbers and Quadratic Equations", [
    ["Complex Numbers", ["Algebra", "Modulus", "Argument", "Conjugate", "Argand Plane"]],
    ["Quadratic Equations", ["Roots", "Nature of Roots", "Discriminant"]],
  ]),
  makeChapter("Matrices and Determinants", [
    ["Matrices", ["Types", "Operations", "Transpose", "Inverse"]],
    ["Determinants", ["Evaluation", "Properties", "Minors", "Cofactors"]],
  ]),
  makeChapter("Permutations and Combinations", [
    ["Permutations", ["Linear Arrangements", "Circular Arrangements"]],
    ["Combinations", ["Selection", "Properties"]],
  ]),
  makeChapter("Binomial Theorem", [
    ["Expansion", ["General Term", "Middle Term", "Properties"]],
  ]),
  makeChapter("Sequence and Series", [
    ["Progressions", ["AP", "GP", "HP"]],
    ["Series", ["Sum of AP", "Sum of GP", "Special Series"]],
  ]),
  makeChapter("Trigonometry", [
    ["Trigonometric Functions", ["Identities", "Equations", "Inverse Trigonometric Functions"]],
  ]),
  makeChapter("Coordinate Geometry", [
    ["Straight Lines", ["Slope", "Forms of Line", "Angle", "Distance"]],
    ["Circles", ["Equation", "Tangents", "Chord"]],
    ["Conic Sections", ["Parabola", "Ellipse", "Hyperbola"]],
  ]),
  makeChapter("Three Dimensional Geometry", [
    ["3D Coordinates", ["Distance", "Section Formula"]],
    ["Lines and Planes", ["Direction Ratios", "Direction Cosines"]],
  ]),
  makeChapter("Vector Algebra", [
    ["Vector Operations", ["Addition", "Dot Product", "Cross Product"]],
  ]),
  makeChapter("Limit, Continuity and Differentiability", [
    ["Limits", ["Standard Limits", "Algebraic Limits", "Trigonometric Limits"]],
    ["Continuity", ["Continuity at a Point"]],
    ["Differentiability", ["First Principle", "Rules of Differentiation"]],
  ]),
  makeChapter("Integral Calculus", [
    ["Indefinite Integration", ["Substitution", "By Parts", "Partial Fractions"]],
    ["Definite Integration", ["Properties", "Evaluation"]],
    ["Area Under Curves", ["Area Bounded by Curves"]],
  ]),
  makeChapter("Differential Equations", [
    ["Differential Equations", ["Order", "Degree", "Formation", "Solutions"]],
  ]),
  makeChapter("Statistics and Probability", [
    ["Statistics", ["Mean", "Variance", "Standard Deviation"]],
    ["Probability", ["Conditional Probability", "Bayes Theorem", "Events"]],
  ]),
];

const jeeAdvanced = [
  makeChapter("Sets, Relations and Functions", [
    ["Sets", ["Set Operations", "Power Set", "Venn Diagrams"]],
    ["Relations and Functions", ["Equivalence Relations", "One-One", "Onto", "Inverse"]],
  ]),
  makeChapter("Algebra", [
    ["Complex Numbers", ["Modulus", "Argument", "De Moivre's Theorem", "Roots"]],
    ["Quadratic Equations", ["Roots", "Nature of Roots"]],
    ["Sequences and Series", ["AP", "GP", "HP", "Special Series"]],
    ["Binomial Theorem", ["General Term", "Middle Term"]],
    ["Permutations and Combinations", ["Arrangements", "Selections"]],
  ]),
  makeChapter("Matrices", [
    ["Matrices and Determinants", ["Operations", "Inverse", "Properties", "Linear Equations"]],
  ]),
  makeChapter("Probability and Statistics", [
    ["Probability", ["Conditional Probability", "Bayes Theorem", "Random Variables"]],
    ["Statistics", ["Mean", "Variance", "Standard Deviation"]],
  ]),
  makeChapter("Trigonometry", [
    ["Trigonometric Functions", ["Identities", "Equations", "Inverse Functions"]],
  ]),
  makeChapter("Analytical Geometry", [
    ["Straight Lines", ["Slope", "Distance", "Angle"]],
    ["Circles", ["Equation", "Tangents", "Chord"]],
    ["Conic Sections", ["Parabola", "Ellipse", "Hyperbola"]],
    ["Three Dimensional Geometry", ["Lines", "Planes", "Distance"]],
  ]),
  makeChapter("Differential Calculus", [
    ["Limits and Continuity", ["Limits", "Continuity", "Differentiability"]],
    ["Differentiation", ["Rules", "Implicit Differentiation"]],
    ["Applications", ["Tangents", "Normals", "Monotonicity", "Maxima and Minima"]],
  ]),
  makeChapter("Integral Calculus", [
    ["Indefinite Integrals", ["Substitution", "By Parts", "Partial Fractions"]],
    ["Definite Integrals", ["Properties", "Evaluation"]],
    ["Differential Equations", ["Formation", "Solutions"]],
  ]),
  makeChapter("Vectors", [
    ["Vector Algebra", ["Addition", "Dot Product", "Cross Product", "Scalar Triple Product"]],
  ]),
];

export const SYLLABUS = {
  TG_IPE: intermediate,
  AP_IPE: intermediate,
  TG_EAPCET: intermediate,
  AP_EAPCET: intermediate,
  JEE_MAIN: jeeMain,
  JEE_ADVANCED: jeeAdvanced,
};

export function getChapters(exam) {
  return SYLLABUS[exam] || [];
}

export function getTopics(exam, chapterName) {
  const chapter = getChapters(exam).find(
    item => item.chapter === chapterName
  );
  return chapter?.topics || [];
}

export function getSubtopics(exam, chapterName, topicName) {
  const topic = getTopics(exam, chapterName).find(
    item => item.topic === topicName
  );
  return topic?.subtopics || [];
}
