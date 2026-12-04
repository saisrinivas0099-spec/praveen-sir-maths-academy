
/*
  PRAVEEN SIR MATHS ACADEMY
  Syllabus Data
  Exams:
  1. TG IPE
  2. AP IPE
  3. TG EAPCET
  4. AP EAPCET
  5. JEE Main
  6. JEE Advanced

  Structure:
  SYLLABUS[EXAM_ID] = [
    {
      chapter: "...",
      topics: [
        { topic: "...", subtopics: ["...", "..."] }
      ]
    }
  ]
*/

export const EXAMS = [
  { id: "TG_IPE", name: "TG IPE" },
  { id: "AP_IPE", name: "AP IPE" },
  { id: "TG_EAPCET", name: "TG EAPCET" },
  { id: "AP_EAPCET", name: "AP EAPCET" },
  { id: "JEE_MAIN", name: "JEE Main" },
  { id: "JEE_ADVANCED", name: "JEE Advanced" }
];

export const SUBJECTS = [
  { id: "MATHEMATICS", name: "Mathematics" }
];

export const SYLLABUS_VERSIONS = {
  TG_IPE: "2026-27",
  AP_IPE: "2026-27",
  TG_EAPCET: "2026",
  AP_EAPCET: "2026",
  JEE_MAIN: "2027",
  JEE_ADVANCED: "2026"
};

const makeChapter = (chapter, topics) => ({
  chapter,
  topics: topics.map(item => ({
    topic: item[0],
    subtopics: item[1] || []
  }))
});

const makeSyllabus = (data) =>
  data.map(([chapter, topics]) => makeChapter(chapter, topics));

export const SYLLABUS = {

/* =====================================================
   1. TG IPE
   ===================================================== */

TG_IPE: makeSyllabus([

  // FIRST YEAR - MATHEMATICS IA

  ["IA - Functions", [
    ["Functions", [
      "Definition of a function",
      "Domain and range",
      "Real-valued functions",
      "Types of functions",
      "One-one functions",
      "Onto functions",
      "Bijective functions",
      "Composite functions",
      "Inverse functions"
    ]]
  ]],

  ["IA - Mathematical Induction", [
    ["Principle of Mathematical Induction", [
      "Statement of the principle",
      "First principle of mathematical induction",
      "Applications of mathematical induction",
      "Divisibility problems",
      "Inequality problems"
    ]]
  ]],

  ["IA - Matrices", [
    ["Matrices", [
      "Definition and order of a matrix",
      "Types of matrices",
      "Equality of matrices",
      "Addition and subtraction of matrices",
      "Scalar multiplication",
      "Multiplication of matrices",
      "Transpose of a matrix",
      "Symmetric and skew-symmetric matrices",
      "Determinants",
      "Minors and cofactors",
      "Adjoint of a matrix",
      "Inverse of a matrix",
      "Rank of a matrix",
      "Solution of linear equations"
    ]]
  ]],

  ["IA - Addition of Vectors", [
    ["Vectors", [
      "Classification of vectors",
      "Magnitude and direction",
      "Position vector",
      "Equal vectors",
      "Negative vectors",
      "Addition of vectors",
      "Properties of vector addition",
      "Scalar multiplication",
      "Components of a vector",
      "Resolution of vectors"
    ]]
  ]],

  ["IA - Product of Vectors", [
    ["Products of Vectors", [
      "Scalar or dot product",
      "Properties of scalar product",
      "Angle between two vectors",
      "Vector or cross product",
      "Properties of vector product",
      "Geometrical applications",
      "Scalar triple product",
      "Vector triple product"
    ]]
  ]],

  ["IA - Trigonometric Ratios up to Transformations", [
    ["Trigonometric Ratios", [
      "Trigonometric ratios",
      "Compound angles",
      "Multiple angles",
      "Sub-multiple angles",
      "Transformations",
      "Sum and product formulae"
    ]]
  ]],

  ["IA - Trigonometric Equations", [
    ["Trigonometric Equations", [
      "General solutions",
      "Simple trigonometric equations",
      "Solutions of trigonometric equations"
    ]]
  ]],

  ["IA - Inverse Trigonometric Functions", [
    ["Inverse Trigonometric Functions", [
      "Definition",
      "Bijection",
      "Graphs",
      "Properties of inverse trigonometric functions"
    ]]
  ]],

  ["IA - Hyperbolic Functions", [
    ["Hyperbolic Functions", [
      "Definitions",
      "Graphs of hyperbolic functions",
      "Inverse hyperbolic functions",
      "Addition formulae"
    ]]
  ]],

  ["IA - Properties of Triangles", [
    ["Properties of Triangles", [
      "Relation between sides and angles",
      "Sine rule",
      "Cosine rule",
      "Tangent rule",
      "Projection formulae",
      "Half-angle formulae",
      "Area of a triangle",
      "In-circle",
      "Ex-circle"
    ]]
  ]],

  // FIRST YEAR - MATHEMATICS IB

  ["IB - Locus", [
    ["Locus", [
      "Definition of locus",
      "Illustrations of locus",
      "Equation of locus",
      "Problems connected with locus"
    ]]
  ]],

  ["IB - Transformation of Axes", [
    ["Transformation of Axes", [
      "Translation of axes",
      "Rules of transformation",
      "Derivations",
      "Illustrations",
      "Rotation of axes"
    ]]
  ]],

  ["IB - The Straight Line", [
    ["Straight Lines", [
      "Revision of fundamental results",
      "Normal form",
      "Symmetric form",
      "Reduction into various forms",
      "Intersection of two straight lines",
      "Family of straight lines",
      "Concurrent lines",
      "Condition for concurrency",
      "Angle between two lines",
      "Length of perpendicular",
      "Distance between parallel lines"
    ]]
  ]],

  ["IB - Pair of Straight Lines", [
    ["Pair of Straight Lines", [
      "Homogeneous second degree equation",
      "Pair of straight lines through origin",
      "Angle between pair of lines",
      "Condition for perpendicular lines",
      "Condition for coincident lines",
      "General second degree equation",
      "Combined equation of two lines"
    ]]
  ]],

  ["IB - Three Dimensional Coordinates", [
    ["Three Dimensional Coordinates", [
      "Coordinates in three dimensions",
      "Distance between two points",
      "Section formula",
      "Direction ratios",
      "Direction cosines"
    ]]
  ]],

  ["IB - Direction Cosines and Direction Ratios", [
    ["Direction Cosines and Ratios", [
      "Direction ratios",
      "Direction cosines",
      "Relation between direction cosines",
      "Angle between two lines",
      "Conditions for perpendicularity"
    ]]
  ]],

  ["IB - Plane", [
    ["Plane", [
      "Equation of a plane",
      "Normal form of a plane",
      "Intercept form",
      "General equation of a plane",
      "Angle between two planes",
      "Distance of a point from a plane"
    ]]
  ]],

  // SECOND YEAR - TG IPE

  ["IIA - Complex Numbers", [
    ["Complex Numbers", [
      "Complex number as an ordered pair",
      "Representation in a + ib form",
      "Fundamental operations",
      "Modulus",
      "Amplitude",
      "Geometrical representation",
      "Polar representation",
      "Argand plane"
    ]]
  ]],

  ["IIA - De Moivre's Theorem", [
    ["De Moivre's Theorem", [
      "Integral powers",
      "Rational powers",
      "De Moivre's theorem",
      "nth roots of unity",
      "Geometrical interpretation"
    ]]
  ]],

  ["IIA - Quadratic Expressions", [
    ["Quadratic Expressions", [
      "Quadratic expressions",
      "Quadratic equations in one variable",
      "Nature of roots",
      "Sign of quadratic expressions",
      "Change of signs",
      "Maximum and minimum",
      "Quadratic inequalities"
    ]]
  ]],

  ["IIA - Theory of Equations", [
    ["Theory of Equations", [
      "Relation between roots and coefficients",
      "Transformation of equations",
      "Reciprocal equations",
      "Equations with real coefficients",
      "Complex roots in conjugate pairs"
    ]]
  ]],

  ["IIA - Permutations and Combinations", [
    ["Permutations", [
      "Fundamental principle of counting",
      "Linear permutations",
      "Circular permutations",
      "Permutations of n dissimilar objects",
      "Permutations with repetitions",
      "Permutations with constant repetitions"
    ]],
    ["Combinations", [
      "Definition of combinations",
      "Properties of combinations",
      "Theorems on combinations"
    ]]
  ]],

  ["IIA - Binomial Theorem", [
    ["Binomial Theorem", [
      "Positive integral index",
      "General term",
      "Middle term",
      "Rational index",
      "Approximations using binomial theorem"
    ]]
  ]],

  ["IIA - Partial Fractions", [
    ["Partial Fractions", [
      "Rational fractions",
      "Non-repeated linear factors",
      "Repeated linear factors",
      "Irreducible quadratic factors"
    ]]
  ]],

  ["IIA - Measures of Dispersion", [
    ["Measures of Dispersion", [
      "Range",
      "Mean deviation",
      "Variance",
      "Standard deviation",
      "Coefficient of variation"
    ]]
  ]],

  ["IIA - Probability", [
    ["Probability", [
      "Random experiments",
      "Sample space",
      "Events",
      "Types of events",
      "Probability of an event",
      "Addition theorem",
      "Conditional probability",
      "Independent events",
      "Bayes theorem"
    ]]
  ]],

  ["IIB - Circle", [
    ["Circle", [
      "Equation of a circle",
      "Standard form",
      "General form",
      "Position of a point",
      "Tangent to a circle",
      "Normal to a circle"
    ]]
  ]],

  ["IIB - System of Circles", [
    ["System of Circles", [
      "Family of circles",
      "Radical axis",
      "Coaxial system",
      "Orthogonal circles",
      "Common tangents"
    ]]
  ]],

  ["IIB - Parabola", [
    ["Parabola", [
      "Definition",
      "Standard equation",
      "Focus and directrix",
      "Axis and vertex",
      "Latus rectum",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["IIB - Ellipse", [
    ["Ellipse", [
      "Definition",
      "Standard equation",
      "Foci",
      "Eccentricity",
      "Directrices",
      "Latus rectum",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["IIB - Hyperbola", [
    ["Hyperbola", [
      "Definition",
      "Standard equation",
      "Foci",
      "Eccentricity",
      "Directrices",
      "Asymptotes",
      "Latus rectum",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["IIB - Integration", [
    ["Integration", [
      "Integration as inverse differentiation",
      "Standard integrals",
      "Methods of integration",
      "Integration by substitution",
      "Integration by parts",
      "Partial fractions",
      "Definite integrals",
      "Properties of definite integrals"
    ]]
  ]],

  ["IIB - Definite Integrals and Applications", [
    ["Definite Integrals", [
      "Evaluation of definite integrals",
      "Properties of definite integrals",
      "Area under curves"
    ]],
    ["Differential Equations", [
      "Order and degree",
      "Formation of differential equations",
      "Solution of differential equations",
      "Variable separable method",
      "Linear differential equations"
    ]]
  ]]
]),

/* =====================================================
   2. AP IPE
   ===================================================== */

AP_IPE: makeSyllabus([

  // FIRST YEAR - MATHEMATICS IA

  ["IA - Sets", [
    ["Sets", [
      "Sets and their representations",
      "Empty set",
      "Finite and infinite sets",
      "Equal sets",
      "Subsets",
      "Intervals as subsets of real numbers",
      "Venn diagrams",
      "Operations on sets",
      "Complement of a set",
      "Properties of set operations"
    ]]
  ]],

  ["IA - Relations and Functions", [
    ["Relations", [
      "Ordered pairs",
      "Cartesian product",
      "Relations",
      "Domain and range of relations"
    ]],
    ["Functions", [
      "Definition of a function",
      "Domain and range",
      "Types of functions",
      "One-one and onto functions",
      "Composite functions",
      "Invertible functions"
    ]]
  ]],

  ["IA - Trigonometric Functions", [
    ["Trigonometric Functions", [
      "Angles",
      "Measurement of angles",
      "Trigonometric functions",
      "Signs of trigonometric functions",
      "Trigonometric identities",
      "Graphs of trigonometric functions",
      "Trigonometric equations"
    ]]
  ]],

  ["IA - Complex Numbers and Quadratic Equations", [
    ["Complex Numbers", [
      "Need for complex numbers",
      "Algebra of complex numbers",
      "Conjugate of a complex number",
      "Modulus of a complex number",
      "Argand plane"
    ]],
    ["Quadratic Equations", [
      "Quadratic equations",
      "Roots of quadratic equations",
      "Nature of roots",
      "Relation between roots and coefficients"
    ]]
  ]],

  ["IA - Linear Inequalities", [
    ["Linear Inequalities", [
      "Inequalities",
      "Properties of inequalities",
      "Algebraic solutions",
      "Graphical solutions",
      "Linear inequalities in two variables"
    ]]
  ]],

  ["IA - Permutations and Combinations", [
    ["Permutations", [
      "Fundamental principle of counting",
      "Factorial notation",
      "Permutations",
      "Permutations with restrictions"
    ]],
    ["Combinations", [
      "Combinations",
      "Properties of combinations",
      "Relation between permutations and combinations"
    ]]
  ]],

  ["IA - Binomial Theorem", [
    ["Binomial Theorem", [
      "Positive integral index",
      "General term",
      "Middle term",
      "Properties of binomial coefficients"
    ]]
  ]],

  ["IA - Sequences and Series", [
    ["Sequences", [
      "Sequences",
      "Arithmetic progression",
      "Geometric progression"
    ]],
    ["Series", [
      "Arithmetic mean",
      "Geometric mean",
      "Sum of n terms",
      "Special series"
    ]]
  ]],

  // FIRST YEAR - MATHEMATICS IB

  ["IB - Straight Lines", [
    ["Straight Lines", [
      "Slope of a line",
      "Angle between two lines",
      "Various forms of equations",
      "General equation of a line",
      "Distance of a point from a line"
    ]]
  ]],

  ["IB - Conic Sections", [
    ["Conic Sections", [
      "Sections of a cone",
      "Circle",
      "Parabola",
      "Ellipse",
      "Hyperbola",
      "Standard equations",
      "Focus and directrix",
      "Eccentricity"
    ]]
  ]],

  ["IB - Introduction to Three Dimensional Geometry", [
    ["Three Dimensional Geometry", [
      "Coordinate axes",
      "Coordinate planes",
      "Coordinates of a point",
      "Distance formula",
      "Section formula"
    ]]
  ]],

  ["IB - Limits and Derivatives", [
    ["Limits", [
      "Intuitive idea of limits",
      "Limits of polynomials",
      "Limits of rational functions",
      "Algebra of limits"
    ]],
    ["Derivatives", [
      "Rate of change",
      "Derivative as a limit",
      "Derivatives of standard functions",
      "Algebra of derivatives"
    ]]
  ]],

  ["IB - Statistics", [
    ["Statistics", [
      "Measures of dispersion",
      "Range",
      "Mean deviation",
      "Variance",
      "Standard deviation"
    ]]
  ]],

  ["IB - Probability", [
    ["Probability", [
      "Random experiments",
      "Sample space",
      "Events",
      "Probability of an event",
      "Axiomatic approach",
      "Addition theorem"
    ]]
  ]],

  // SECOND YEAR - NCERT BASED 2026-27

  ["II Year - Relations and Functions", [
    ["Relations", [
      "Types of relations",
      "Reflexive relations",
      "Symmetric relations",
      "Transitive relations",
      "Equivalence relations"
    ]],
    ["Functions", [
      "Types of functions",
      "One-one functions",
      "Onto functions",
      "Composition of functions",
      "Invertible functions"
    ]]
  ]],

  ["II Year - Inverse Trigonometric Functions", [
    ["Inverse Trigonometric Functions", [
      "Basic concepts",
      "Domain and range",
      "Principal value branches",
      "Graphs",
      "Properties of inverse trigonometric functions"
    ]]
  ]],

  ["II Year - Matrices", [
    ["Matrices", [
      "Introduction to matrices",
      "Types of matrices",
      "Equality of matrices",
      "Operations on matrices",
      "Transpose of a matrix",
      "Symmetric matrices",
      "Skew-symmetric matrices",
      "Invertible matrices"
    ]]
  ]],

  ["II Year - Determinants", [
    ["Determinants", [
      "Determinants",
      "Properties of determinants",
      "Area of a triangle",
      "Minors and cofactors",
      "Adjoint of a matrix",
      "Inverse of a matrix",
      "Applications of determinants",
      "Solution of linear equations"
    ]]
  ]],

  ["II Year - Continuity and Differentiability", [
    ["Continuity", [
      "Continuity of functions",
      "Algebra of continuous functions"
    ]],
    ["Differentiability", [
      "Differentiability",
      "Chain rule",
      "Derivatives of composite functions",
      "Exponential functions",
      "Logarithmic functions",
      "Logarithmic differentiation",
      "Parametric differentiation",
      "Second order derivatives"
    ]]
  ]],

  ["II Year - Application of Derivatives", [
    ["Applications of Derivatives", [
      "Rate of change of quantities",
      "Increasing functions",
      "Decreasing functions",
      "Tangents and normals",
      "Approximations",
      "Maxima and minima"
    ]]
  ]],

  ["II Year - Integrals", [
    ["Indefinite Integrals", [
      "Integration as inverse differentiation",
      "Methods of integration",
      "Substitution",
      "Integration by parts",
      "Partial fractions",
      "Integration of trigonometric functions"
    ]],
    ["Definite Integrals", [
      "Definite integrals",
      "Properties of definite integrals",
      "Evaluation of definite integrals"
    ]]
  ]],

  ["II Year - Applications of Integrals", [
    ["Applications of Integrals", [
      "Area under simple curves",
      "Area between curves",
      "Area bounded by lines and curves"
    ]]
  ]],

  ["II Year - Differential Equations", [
    ["Differential Equations", [
      "Order and degree",
      "Formation of differential equations",
      "General and particular solutions",
      "Separation of variables",
      "Homogeneous differential equations",
      "Linear differential equations"
    ]]
  ]],

  ["II Year - Vector Algebra", [
    ["Vectors", [
      "Vectors and scalars",
      "Magnitude and direction",
      "Direction cosines",
      "Types of vectors",
      "Addition of vectors",
      "Multiplication by a scalar",
      "Position vector"
    ]],
    ["Products of Vectors", [
      "Scalar product",
      "Properties of scalar product",
      "Vector product",
      "Properties of vector product",
      "Applications"
    ]]
  ]],

  ["II Year - Three Dimensional Geometry", [
    ["Three Dimensional Geometry", [
      "Direction cosines",
      "Direction ratios",
      "Equation of a line",
      "Angle between two lines",
      "Shortest distance",
      "Equation of a plane",
      "Angle between planes",
      "Distance of a point from a plane"
    ]]
  ]],

  ["II Year - Linear Programming", [
    ["Linear Programming", [
      "Introduction",
      "Linear programming problems",
      "Mathematical formulation",
      "Feasible region",
      "Optimal solution",
      "Graphical method"
    ]]
  ]],

  ["II Year - Probability", [
    ["Probability", [
      "Conditional probability",
      "Multiplication theorem",
      "Independent events",
      "Bayes theorem",
      "Random variables",
      "Probability distributions",
      "Mean of a probability distribution",
      "Variance"
    ]]
  ]]
]),

/* =====================================================
   3. TG EAPCET 2026
   ===================================================== */

TG_EAPCET: makeSyllabus([

  ["Algebra - Functions", [
    ["Functions", [
      "Types of functions",
      "Domain and range",
      "Composite functions",
      "Inverse functions"
    ]]
  ]],

  ["Algebra - Mathematical Induction", [
    ["Mathematical Induction", [
      "Principle of mathematical induction",
      "Applications"
    ]]
  ]],

  ["Algebra - Matrices", [
    ["Matrices", [
      "Types of matrices",
      "Matrix operations",
      "Transpose",
      "Determinants",
      "Minors and cofactors",
      "Adjoint",
      "Inverse",
      "Rank",
      "System of linear equations"
    ]]
  ]],

  ["Algebra - Complex Numbers", [
    ["Complex Numbers", [
      "Algebra of complex numbers",
      "Conjugate",
      "Modulus",
      "Amplitude",
      "Argand diagram",
      "Polar form"
    ]]
  ]],

  ["Algebra - De Moivre's Theorem", [
    ["De Moivre's Theorem", [
      "Integral powers",
      "Rational powers",
      "Roots of unity"
    ]]
  ]],

  ["Algebra - Quadratic Expressions", [
    ["Quadratic Expressions", [
      "Quadratic equations",
      "Nature of roots",
      "Sign of quadratic expressions",
      "Maximum and minimum",
      "Quadratic inequalities"
    ]]
  ]],

  ["Algebra - Theory of Equations", [
    ["Theory of Equations", [
      "Roots and coefficients",
      "Transformation of equations",
      "Reciprocal equations",
      "Complex roots"
    ]]
  ]],

  ["Algebra - Permutations and Combinations", [
    ["Permutations", [
      "Fundamental principle of counting",
      "Linear permutations",
      "Circular permutations",
      "Permutations with repetitions"
    ]],
    ["Combinations", [
      "Combinations",
      "Properties of combinations"
    ]]
  ]],

  ["Algebra - Binomial Theorem", [
    ["Binomial Theorem", [
      "Positive integral index",
      "General term",
      "Middle term",
      "Rational index",
      "Approximations"
    ]]
  ]],

  ["Algebra - Partial Fractions", [
    ["Partial Fractions", [
      "Rational fractions",
      "Linear factors",
      "Repeated factors",
      "Irreducible factors"
    ]]
  ]],

  ["Trigonometry - Trigonometric Ratios", [
    ["Trigonometric Ratios", [
      "Compound angles",
      "Multiple angles",
      "Sub-multiple angles",
      "Transformations",
      "Sum and product formulae"
    ]]
  ]],

  ["Trigonometry - Trigonometric Equations", [
    ["Trigonometric Equations", [
      "General solutions",
      "Simple trigonometric equations"
    ]]
  ]],

  ["Trigonometry - Inverse Trigonometric Functions", [
    ["Inverse Trigonometric Functions", [
      "Definitions",
      "Graphs",
      "Properties"
    ]]
  ]],

  ["Trigonometry - Hyperbolic Functions", [
    ["Hyperbolic Functions", [
      "Definitions",
      "Graphs",
      "Inverse hyperbolic functions",
      "Addition formulae"
    ]]
  ]],

  ["Trigonometry - Properties of Triangles", [
    ["Properties of Triangles", [
      "Sine rule",
      "Cosine rule",
      "Tangent rule",
      "Projection formulae",
      "Half-angle formulae",
      "Area of triangle",
      "In-circle and ex-circle"
    ]]
  ]],

  ["Vector Algebra - Addition of Vectors", [
    ["Addition of Vectors", [
      "Types of vectors",
      "Addition",
      "Scalar multiplication",
      "Components of vectors"
    ]]
  ]],

  ["Vector Algebra - Product of Vectors", [
    ["Product of Vectors", [
      "Scalar product",
      "Vector product",
      "Scalar triple product",
      "Vector triple product"
    ]]
  ]],

  ["Probability - Measures of Dispersion", [
    ["Measures of Dispersion", [
      "Range",
      "Mean deviation",
      "Variance",
      "Standard deviation"
    ]]
  ]],

  ["Probability - Probability", [
    ["Probability", [
      "Random experiments",
      "Sample space",
      "Events",
      "Addition theorem",
      "Conditional probability",
      "Independent events",
      "Bayes theorem"
    ]]
  ]],

  ["Probability - Random Variables and Distributions", [
    ["Random Variables", [
      "Discrete random variables",
      "Probability distributions",
      "Mean",
      "Variance"
    ]]
  ]],

  ["Coordinate Geometry - Locus", [
    ["Locus", [
      "Definition",
      "Equation of locus",
      "Problems on locus"
    ]]
  ]],

  ["Coordinate Geometry - Transformation of Axes", [
    ["Transformation of Axes", [
      "Translation",
      "Rotation",
      "Transformation formulae"
    ]]
  ]],

  ["Coordinate Geometry - Straight Lines", [
    ["Straight Lines", [
      "Various forms of a straight line",
      "Angle between lines",
      "Distance of a point from a line",
      "Family of lines",
      "Concurrent lines"
    ]]
  ]],

  ["Coordinate Geometry - Pair of Straight Lines", [
    ["Pair of Straight Lines", [
      "Homogeneous equations",
      "Angle between lines",
      "Combined equation",
      "General second degree equation"
    ]]
  ]],

  ["Coordinate Geometry - Circle", [
    ["Circle", [
      "Standard equation",
      "General equation",
      "Tangent",
      "Normal",
      "Chord"
    ]]
  ]],

  ["Coordinate Geometry - System of Circles", [
    ["System of Circles", [
      "Family of circles",
      "Radical axis",
      "Coaxial system",
      "Orthogonal circles"
    ]]
  ]],

  ["Coordinate Geometry - Parabola", [
    ["Parabola", [
      "Standard equation",
      "Focus",
      "Directrix",
      "Eccentricity",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["Coordinate Geometry - Ellipse", [
    ["Ellipse", [
      "Standard equation",
      "Foci",
      "Eccentricity",
      "Directrices",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["Coordinate Geometry - Hyperbola", [
    ["Hyperbola", [
      "Standard equation",
      "Foci",
      "Eccentricity",
      "Asymptotes",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["Coordinate Geometry - Three Dimensional Coordinates", [
    ["Three Dimensional Coordinates", [
      "Coordinates in space",
      "Distance formula",
      "Section formula"
    ]]
  ]],

  ["Coordinate Geometry - Direction Cosines and Ratios", [
    ["Direction Cosines and Ratios", [
      "Direction ratios",
      "Direction cosines",
      "Angle between lines"
    ]]
  ]],

  ["Coordinate Geometry - Plane", [
    ["Plane", [
      "Equation of a plane",
      "Normal form",
      "Angle between planes",
      "Distance from a point to a plane"
    ]]
  ]],

  ["Calculus - Limits and Continuity", [
    ["Limits", [
      "Limits of functions",
      "Standard limits",
      "Algebra of limits"
    ]],
    ["Continuity", [
      "Continuity at a point",
      "Continuity in an interval"
    ]]
  ]],

  ["Calculus - Differentiation", [
    ["Differentiation", [
      "Derivatives from first principles",
      "Rules of differentiation",
      "Chain rule",
      "Implicit differentiation",
      "Logarithmic differentiation",
      "Parametric differentiation",
      "Higher order derivatives"
    ]]
  ]],

  ["Calculus - Applications of Derivatives", [
    ["Applications of Derivatives", [
      "Rate of change",
      "Increasing and decreasing functions",
      "Tangents and normals",
      "Maxima and minima"
    ]]
  ]],

  ["Calculus - Integration", [
    ["Integration", [
      "Standard integrals",
      "Substitution",
      "Integration by parts",
      "Partial fractions",
      "Trigonometric integrals"
    ]]
  ]],

  ["Calculus - Definite Integrals", [
    ["Definite Integrals", [
      "Evaluation",
      "Properties",
      "Area under curves"
    ]]
  ]],

  ["Calculus - Differential Equations", [
    ["Differential Equations", [
      "Order and degree",
      "Formation",
      "Variable separable method",
      "Linear differential equations"
    ]]
  ]]
]),

/* =====================================================
   4. AP EAPCET 2026
   ===================================================== */

AP_EAPCET: makeSyllabus([

  ["Algebra - Functions", [
    ["Functions", [
      "Types of functions",
      "Domain and range",
      "Composite functions",
      "Inverse functions"
    ]]
  ]],

  ["Algebra - Mathematical Induction", [
    ["Mathematical Induction", [
      "Principle of mathematical induction",
      "Applications"
    ]]
  ]],

  ["Algebra - Matrices", [
    ["Matrices", [
      "Types of matrices",
      "Matrix operations",
      "Transpose",
      "Determinants",
      "Minors and cofactors",
      "Adjoint",
      "Inverse",
      "Rank",
      "Linear equations"
    ]]
  ]],

  ["Algebra - Complex Numbers", [
    ["Complex Numbers", [
      "Complex numbers",
      "Conjugate",
      "Modulus",
      "Amplitude",
      "Argand diagram",
      "Polar representation"
    ]]
  ]],

  ["Algebra - De Moivre's Theorem", [
    ["De Moivre's Theorem", [
      "Integral powers",
      "Rational powers",
      "Roots of unity"
    ]]
  ]],

  ["Algebra - Quadratic Expressions", [
    ["Quadratic Expressions", [
      "Quadratic equations",
      "Sign of quadratic expressions",
      "Maximum and minimum",
      "Quadratic inequalities"
    ]]
  ]],

  ["Algebra - Theory of Equations", [
    ["Theory of Equations", [
      "Roots and coefficients",
      "Transformation of equations",
      "Reciprocal equations",
      "Complex roots"
    ]]
  ]],

  ["Algebra - Permutations and Combinations", [
    ["Permutations", [
      "Fundamental principle of counting",
      "Linear permutations",
      "Circular permutations",
      "Permutations with repetitions"
    ]],
    ["Combinations", [
      "Combinations",
      "Properties of combinations"
    ]]
  ]],

  ["Algebra - Binomial Theorem", [
    ["Binomial Theorem", [
      "Positive integral index",
      "General term",
      "Middle term",
      "Rational index",
      "Approximations"
    ]]
  ]],

  ["Algebra - Partial Fractions", [
    ["Partial Fractions", [
      "Rational fractions",
      "Non-repeated linear factors",
      "Repeated factors",
      "Irreducible factors"
    ]]
  ]],

  ["Trigonometry - Trigonometric Ratios", [
    ["Trigonometric Ratios", [
      "Compound angles",
      "Multiple angles",
      "Sub-multiple angles",
      "Transformations",
      "Sum and product formulae"
    ]]
  ]],

  ["Trigonometry - Trigonometric Equations", [
    ["Trigonometric Equations", [
      "General solutions",
      "Simple trigonometric equations"
    ]]
  ]],

  ["Trigonometry - Inverse Trigonometric Functions", [
    ["Inverse Trigonometric Functions", [
      "Definitions",
      "Graphs",
      "Properties"
    ]]
  ]],

  ["Trigonometry - Hyperbolic Functions", [
    ["Hyperbolic Functions", [
      "Definitions",
      "Graphs",
      "Inverse hyperbolic functions",
      "Addition formulae"
    ]]
  ]],

  ["Trigonometry - Properties of Triangles", [
    ["Properties of Triangles", [
      "Sine rule",
      "Cosine rule",
      "Tangent rule",
      "Projection formulae",
      "Half-angle formulae",
      "Area of triangle",
      "In-circle and ex-circle"
    ]]
  ]],

  ["Vector Algebra - Addition of Vectors", [
    ["Addition of Vectors", [
      "Types of vectors",
      "Addition",
      "Scalar multiplication",
      "Components of vectors"
    ]]
  ]],

  ["Vector Algebra - Product of Vectors", [
    ["Product of Vectors", [
      "Scalar product",
      "Vector product",
      "Scalar triple product",
      "Vector triple product"
    ]]
  ]],

  ["Measures of Dispersion and Probability", [
    ["Measures of Dispersion", [
      "Range",
      "Mean deviation",
      "Variance",
      "Standard deviation"
    ]],
    ["Probability", [
      "Random experiments",
      "Sample space",
      "Events",
      "Addition theorem",
      "Conditional probability",
      "Independent events",
      "Bayes theorem"
    ]],
    ["Random Variables and Probability Distributions", [
      "Random variables",
      "Probability distributions",
      "Mean",
      "Variance"
    ]]
  ]],

  ["Coordinate Geometry - Locus", [
    ["Locus", [
      "Definition",
      "Equation of locus",
      "Problems on locus"
    ]]
  ]],

  ["Coordinate Geometry - Transformation of Axes", [
    ["Transformation of Axes", [
      "Translation of axes",
      "Rotation of axes"
    ]]
  ]],

  ["Coordinate Geometry - Straight Line", [
    ["Straight Line", [
      "Various forms",
      "Angle between lines",
      "Distance of a point from a line",
      "Family of lines",
      "Concurrent lines"
    ]]
  ]],

  ["Coordinate Geometry - Pair of Straight Lines", [
    ["Pair of Straight Lines", [
      "Homogeneous equations",
      "Angle between lines",
      "Combined equation",
      "General second degree equation"
    ]]
  ]],

  ["Coordinate Geometry - Circle", [
    ["Circle", [
      "Standard equation",
      "General equation",
      "Tangent",
      "Normal",
      "Chord"
    ]]
  ]],

  ["Coordinate Geometry - System of Circles", [
    ["System of Circles", [
      "Family of circles",
      "Radical axis",
      "Coaxial system",
      "Orthogonal circles"
    ]]
  ]],

  ["Coordinate Geometry - Parabola", [
    ["Parabola", [
      "Standard equation",
      "Focus",
      "Directrix",
      "Eccentricity",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["Coordinate Geometry - Ellipse", [
    ["Ellipse", [
      "Standard equation",
      "Foci",
      "Eccentricity",
      "Directrices",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["Coordinate Geometry - Hyperbola", [
    ["Hyperbola", [
      "Standard equation",
      "Foci",
      "Eccentricity",
      "Asymptotes",
      "Tangent",
      "Normal"
    ]]
  ]],

  ["Coordinate Geometry - Three Dimensional Coordinates", [
    ["Three Dimensional Coordinates", [
      "Coordinates in space",
      "Distance formula",
      "Section formula"
    ]]
  ]],

  ["Coordinate Geometry - Direction Cosines and Ratios", [
    ["Direction Cosines and Ratios", [
      "Direction ratios",
      "Direction cosines",
      "Angle between lines"
    ]]
  ]],

  ["Coordinate Geometry - Plane", [
    ["Plane", [
      "Equation of a plane",
      "Normal form",
      "Angle between planes",
      "Distance from a point to a plane"
    ]]
  ]],

  ["Calculus - Limits and Continuity", [
    ["Limits", [
      "Limits of functions",
      "Standard limits",
      "Algebra of limits"
    ]],
    ["Continuity", [
      "Continuity at a point",
      "Continuity in an interval"
    ]]
  ]],

  ["Calculus - Differentiation", [
    ["Differentiation", [
      "Derivatives from first principles",
      "Rules of differentiation",
      "Chain rule",
      "Implicit differentiation",
      "Logarithmic differentiation",
      "Parametric differentiation",
      "Higher order derivatives"
    ]]
  ]],

  ["Calculus - Applications of Derivatives", [
    ["Applications of Derivatives", [
      "Rate of change",
      "Increasing and decreasing functions",
      "Tangents and normals",
      "Maxima and minima"
    ]]
  ]],

  ["Calculus - Integration", [
    ["Integration", [
      "Standard integrals",
      "Substitution",
      "Integration by parts",
      "Partial fractions",
      "Trigonometric integrals"
    ]]
  ]],

  ["Calculus - Definite Integrals", [
    ["Definite Integrals", [
      "Evaluation",
      "Properties",
      "Area under curves"
    ]]
  ]],

  ["Calculus - Differential Equations", [
    ["Differential Equations", [
      "Order and degree",
      "Formation",
      "Variable separable method",
      "Linear differential equations"
    ]]
  ]]
]),

/* =====================================================
   5. JEE MAIN 2027
   ===================================================== */

JEE_MAIN: makeSyllabus([

  ["Sets, Relations and Functions", [
    ["Sets", [
      "Sets and their representation",
      "Empty set",
      "Finite and infinite sets",
      "Subsets",
      "Power set",
      "Universal set",
      "Union and intersection",
      "Complement of sets"
    ]],
    ["Relations and Functions", [
      "Relations",
      "Types of relations",
      "Equivalence relations",
      "Functions",
      "One-one and onto functions",
      "Composition of functions",
      "Inverse functions"
    ]]
  ]],

  ["Complex Numbers and Quadratic Equations", [
    ["Complex Numbers", [
      "Algebra of complex numbers",
      "Argand diagram",
      "Modulus and argument",
      "Conjugate",
      "Triangle inequality"
    ]],
    ["Quadratic Equations", [
      "Quadratic equations",
      "Roots and coefficients",
      "Nature of roots",
      "Formation of quadratic equations"
    ]]
  ]],

  ["Matrices and Determinants", [
    ["Matrices", [
      "Algebra of matrices",
      "Types of matrices",
      "Equality of matrices",
      "Matrix operations",
      "Transpose",
      "Symmetric and skew-symmetric matrices",
      "Invertible matrices"
    ]],
    ["Determinants", [
      "Determinants of order two and three",
      "Properties of determinants",
      "Area of a triangle",
      "Adjoint and inverse",
      "Solution of simultaneous linear equations"
    ]]
  ]],

  ["Permutations and Combinations", [
    ["Permutations", [
      "Fundamental principle of counting",
      "Permutations",
      "Factorial notation"
    ]],
    ["Combinations", [
      "Combinations",
      "Properties of combinations",
      "Simple applications"
    ]]
  ]],

  ["Binomial Theorem and its Simple Applications", [
    ["Binomial Theorem", [
      "Positive integral index",
      "General term",
      "Middle term",
      "Properties of binomial coefficients",
      "Simple applications"
    ]]
  ]],

  ["Sequence and Series", [
    ["Sequences", [
      "Arithmetic progression",
      "Geometric progression",
      "Arithmetic mean",
      "Geometric mean"
    ]],
    ["Series", [
      "Sum of n terms",
      "Special series",
      "Arithmetico-geometric progression"
    ]]
  ]],

  ["Limit, Continuity and Differentiability", [
    ["Limits", [
      "Limits of functions",
      "Algebra of limits",
      "Standard limits"
    ]],
    ["Continuity", [
      "Continuity of functions",
      "Properties of continuous functions"
    ]],
    ["Differentiability", [
      "Derivatives",
      "Chain rule",
      "Implicit differentiation",
      "Derivatives of composite functions",
      "Differentiation of inverse trigonometric functions",
      "Higher order derivatives",
      "Applications of derivatives"
    ]]
  ]],

  ["Integral Calculus", [
    ["Integral Calculus", [
      "Integral as an antiderivative",
      "Fundamental integrals",
      "Integration by substitution",
      "Integration by parts",
      "Partial fractions",
      "Definite integrals",
      "Properties of definite integrals",
      "Area under curves"
    ]]
  ]],

  ["Differential Equations", [
    ["Differential Equations", [
      "Order and degree",
      "Formation of differential equations",
      "General and particular solutions",
      "Separation of variables",
      "Homogeneous differential equations",
      "Linear differential equations"
    ]]
  ]],

  ["Co-ordinate Geometry", [
    ["Two Dimensional Geometry", [
      "Cartesian coordinate system",
      "Distance formula",
      "Section formula",
      "Locus",
      "Straight lines",
      "Angle between two lines",
      "Distance of a point from a line",
      "Circle",
      "Conic sections",
      "Parabola",
      "Ellipse",
      "Hyperbola"
    ]]
  ]],

  ["Three Dimensional Geometry", [
    ["Three Dimensional Geometry", [
      "Coordinates of a point in space",
      "Distance between two points",
      "Section formula",
      "Direction ratios",
      "Direction cosines",
      "Equation of a line",
      "Angle between two lines",
      "Skew lines",
      "Shortest distance between two lines"
    ]]
  ]],

  ["Vector Algebra", [
    ["Vectors", [
      "Scalars and vectors",
      "Magnitude and direction",
      "Direction cosines",
      "Types of vectors",
      "Addition of vectors",
      "Components of vectors",
      "Scalar product",
      "Vector product"
    ]]
  ]],

  ["Statistics and Probability", [
    ["Statistics", [
      "Measures of dispersion",
      "Mean deviation",
      "Variance",
      "Standard deviation"
    ]],
    ["Probability", [
      "Probability of an event",
      "Addition theorem",
      "Multiplication theorem",
      "Conditional probability",
      "Bayes theorem",
      "Probability distributions"
    ]]
  ]],

  ["Trigonometry", [
    ["Trigonometric Functions", [
      "Trigonometric ratios",
      "Trigonometric identities",
      "Trigonometric equations",
      "Inverse trigonometric functions",
      "Properties of triangles"
    ]]
  ]]
]),

/* =====================================================
   6. JEE ADVANCED 2026
   ===================================================== */

JEE_ADVANCED: makeSyllabus([

  ["Sets, Relations and Functions", [
    ["Sets", [
      "Sets and their representation",
      "Union and intersection",
      "Complement",
      "Algebra of sets"
    ]],
    ["Relations and Functions", [
      "Relations",
      "Equivalence relations",
      "Functions",
      "One-one functions",
      "Onto functions",
      "Composition of functions",
      "Inverse functions"
    ]]
  ]],

  ["Algebra", [
    ["Complex Numbers", [
      "Algebra of complex numbers",
      "Modulus and argument",
      "Conjugate",
      "Argand plane",
      "Geometrical interpretation"
    ]],
    ["Quadratic Equations", [
      "Quadratic equations",
      "Roots and coefficients",
      "Nature of roots"
    ]],
    ["Sequences and Series", [
      "Arithmetic progression",
      "Geometric progression",
      "Harmonic progression",
      "Arithmetic mean",
      "Geometric mean",
      "Harmonic mean",
      "Sum of series"
    ]],
    ["Logarithms", [
      "Properties of logarithms",
      "Logarithmic equations"
    ]],
    ["Permutations and Combinations", [
      "Fundamental principle of counting",
      "Permutations",
      "Combinations",
      "Simple applications"
    ]],
    ["Binomial Theorem", [
      "Positive integral index",
      "General term",
      "Middle term",
      "Properties of binomial coefficients"
    ]]
  ]],

  ["Matrices", [
    ["Matrices and Determinants", [
      "Types of matrices",
      "Algebra of matrices",
      "Transpose",
      "Determinants",
      "Properties of determinants",
      "Inverse of a matrix",
      "Systems of linear equations",
      "Consistency of linear equations"
    ]]
  ]],

  ["Probability and Statistics", [
    ["Probability", [
      "Probability of an event",
      "Addition theorem",
      "Multiplication theorem",
      "Conditional probability",
      "Independent events",
      "Bayes theorem"
    ]],
    ["Statistics", [
      "Mean",
      "Median",
      "Mode",
      "Variance",
      "Standard deviation"
    ]]
  ]],

  ["Trigonometry", [
    ["Trigonometric Functions", [
      "Trigonometric ratios",
      "Trigonometric identities",
      "Trigonometric equations",
      "Inverse trigonometric functions",
      "Properties of triangles",
      "Sine rule",
      "Cosine rule"
    ]]
  ]],

  ["Analytical Geometry", [
    ["Two Dimensional Geometry", [
      "Cartesian coordinates",
      "Straight lines",
      "Pair of straight lines",
      "Circle",
      "Parabola",
      "Ellipse",
      "Hyperbola",
      "Tangents and normals",
      "Locus"
    ]],
    ["Three Dimensional Geometry", [
      "Coordinates in space",
      "Direction ratios",
      "Direction cosines",
      "Equation of a line",
      "Equation of a plane",
      "Angle between lines and planes",
      "Distance between points",
      "Shortest distance"
    ]]
  ]],

  ["Differential Calculus", [
    ["Limits and Continuity", [
      "Limits of functions",
      "Continuity",
      "Differentiability"
    ]],
    ["Differentiation", [
      "Derivatives",
      "Chain rule",
      "Implicit differentiation",
      "Parametric differentiation",
      "Higher order derivatives"
    ]],
    ["Applications of Derivatives", [
      "Tangents and normals",
      "Increasing and decreasing functions",
      "Maxima and minima",
      "Rate of change",
      "Rolle's theorem",
      "Lagrange's mean value theorem"
    ]]
  ]],

  ["Integral Calculus", [
    ["Integration", [
      "Indefinite integrals",
      "Standard integrals",
      "Substitution",
      "Integration by parts",
      "Partial fractions"
    ]],
    ["Definite Integrals", [
      "Definite integrals",
      "Properties of definite integrals",
      "Area under curves",
      "Area between curves"
    ]],
    ["Differential Equations", [
      "Order and degree",
      "Formation",
      "General solution",
      "Variable separable method",
      "Linear differential equations"
    ]]
  ]],

  ["Vectors", [
    ["Vector Algebra", [
      "Addition of vectors",
      "Scalar multiplication",
      "Position vectors",
      "Components of vectors",
      "Scalar product",
      "Vector product",
      "Scalar triple product",
      "Vector triple product",
      "Geometrical applications"
    ]]
  ]]
])
};


/* =====================================================
   HELPER FUNCTIONS
   ===================================================== */

export const getChapters = (examId) => {
  const chapters = SYLLABUS[examId];
  return Array.isArray(chapters) ? chapters : [];
};

export const getTopics = (examId, chapterName) => {
  const chapters = SYLLABUS[examId] || [];

  const chapter = chapters.find(
    item => item.chapter === chapterName
  );

  return chapter && Array.isArray(chapter.topics)
    ? chapter.topics
    : [];
};

export const getSubtopics = (examId, chapterName, topicName) => {
  const chapters = SYLLABUS[examId] || [];

  const chapter = chapters.find(
    item => item.chapter === chapterName
  );

  if (!chapter || !Array.isArray(chapter.topics)) {
    return [];
  }

  const topic = chapter.topics.find(
    item => item.topic === topicName
  );

  return topic && Array.isArray(topic.subtopics)
    ? topic.subtopics
    : [];
};

export const getChapterData = (examId, chapterName) => {
  return (SYLLABUS[examId] || []).find(
    item => item.chapter === chapterName
  ) || null;
};

export const getExamSyllabus = (examId) => {
  return SYLLABUS[examId] || [];
};

export const getSyllabusVersion = (examId) => {
  return SYLLABUS_VERSIONS[examId] || "";
};
