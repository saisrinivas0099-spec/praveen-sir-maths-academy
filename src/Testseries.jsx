
import React, { useState } from "react";

const initialSeries = [
  {
    id: "ap-eapcet",
    title: "AP EAPCET Mathematics",
    exam: "AP EAPCET",
    description: "Chapter-wise tests and full-length mock tests.",
    price: 499,
    tests: 20,
  },
  {
    id: "tg-eapcet",
    title: "TG EAPCET Mathematics",
    exam: "TG EAPCET",
    description: "Complete Mathematics practice test series.",
    price: 499,
    tests: 20,
  },
  {
    id: "jee",
    title: "JEE Mathematics",
    exam: "JEE",
    description: "JEE Main level chapter-wise and mock tests.",
    price: 799,
    tests: 30,
  },
];

export default function TestSeries() {
  const [series] = useState(initialSeries);
  const [selected, setSelected] = useState(null);
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [adminMode, setAdminMode] = useState(false);

  const sampleQuestions = [
    {
      id: 1,
      question: "If f(x) = x², then f'(x) is",
      options: ["x", "2x", "x²", "2"],
      answer: 1,
    },
    {
      id: 2,
      question: "The value of sin²θ + cos²θ is",
      options: ["0", "2", "1", "-1"],
      answer: 2,
    },
    {
      id: 3,
      question: "The derivative of sin x is",
      options: ["cos x", "-cos x", "sin x", "-sin x"],
      answer: 0,
    },
  ];

  function startTest(item) {
    setSelected(item);
    setTest(sampleQuestions);
    setAnswers({});
    setResult(null);
  }

  function submitTest() {
    let score = 0;

    test.forEach((q) => {
      if (Number(answers[q.id]) === q.answer) score++;
    });

    setResult({
      score,
      total: test.length,
      percentage: Math.round((score / test.length) * 100),
    });
  }

  function buySeries(item) {
    alert(
      "Payment integration setup required. Razorpay checkout will be enabled after backend configuration."
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-yellow-400">
              Test Series
            </h1>
            <p className="text-slate-400 mt-2">
              Praveen Sir Maths Academy
            </p>
          </div>

          <button
            onClick={() => setAdminMode(!adminMode)}
            className="bg-slate-800 px-4 py-2 rounded-lg"
          >
            {adminMode ? "Student View" : "Admin View"}
          </button>
        </div>

        {test && (
          <div className="bg-slate-900 rounded-2xl p-5 md:p-8">
            <button
              onClick={() => {
                setTest(null);
                setSelected(null);
                setResult(null);
              }}
              className="text-yellow-400 mb-5"
            >
              ← Back to Test Series
            </button>

            <h2 className="text-2xl font-bold mb-2">
              {selected?.title}
            </h2>

            <p className="text-slate-400 mb-6">
              Sample Practice Test
            </p>

            {result ? (
              <div className="text-center py-10">
                <h2 className="text-3xl font-bold text-green-400">
                  Test Completed!
                </h2>
                <p className="text-5xl font-bold my-6">
                  {result.percentage}%
                </p>
                <p>
                  Score: {result.score} / {result.total}
                </p>
                <button
                  onClick={() => {
                    setTest(null);
                    setSelected(null);
                    setResult(null);
                  }}
                  className="bg-yellow-400 text-black px-6 py-3 rounded-lg mt-6 font-bold"
                >
                  Back to Series
                </button>
              </div>
            ) : (
              <>
                {test.map((q, index) => (
                  <div
                    key={q.id}
                    className="border border-slate-700 rounded-xl p-5 mb-5"
                  >
                    <h3 className="font-semibold mb-4">
                      Q{index + 1}. {q.question}
                    </h3>

                    <div className="grid md:grid-cols-2 gap-3">
                      {q.options.map((option, i) => (
                        <button
                          key={i}
                          onClick={() =>
                            setAnswers({
                              ...answers,
                              [q.id]: i,
                            })
                          }
                          className={`p-3 rounded-lg text-left border ${
                            answers[q.id] === i
                              ? "border-yellow-400 bg-yellow-400/10"
                              : "border-slate-700 bg-slate-800"
                          }`}
                        >
                          {String.fromCharCode(65 + i)}. {option}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  onClick={submitTest}
                  className="bg-green-500 text-white px-8 py-3 rounded-lg font-bold"
                >
                  Submit Test
                </button>
              </>
            )}
          </div>
        )}

        {!test && !adminMode && (
          <>
            <div className="grid md:grid-cols-3 gap-5">
              {series.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                >
                  <span className="text-xs bg-blue-900 text-blue-200 px-3 py-1 rounded-full">
                    {item.exam}
                  </span>

                  <h2 className="text-xl font-bold mt-5">
                    {item.title}
                  </h2>

                  <p className="text-slate-400 mt-3 min-h-12">
                    {item.description}
                  </p>

                  <p className="text-yellow-400 text-3xl font-bold mt-5">
                    ₹{item.price}
                  </p>

                  <p className="text-slate-400 mt-2">
                    {item.tests} Tests Included
                  </p>

                  <button
                    onClick={() => buySeries(item)}
                    className="w-full bg-yellow-400 text-black font-bold py-3 rounded-lg mt-5"
                  >
                    Buy Series
                  </button>

                  <button
                    onClick={() => startTest(item)}
                    className="w-full bg-slate-800 py-3 rounded-lg mt-3"
                  >
                    Try Sample Test
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 mt-8">
              <h2 className="text-2xl font-bold">
                Why Choose Our Test Series?
              </h2>
              <div className="grid md:grid-cols-3 gap-5 mt-6">
                <div>📚 Chapter-wise Tests</div>
                <div>⏱️ Timed Mock Tests</div>
                <div>📊 Performance Analysis</div>
              </div>
            </div>
          </>
        )}

        {!test && adminMode && (
          <div className="bg-slate-900 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-4">
              Admin Dashboard
            </h2>
            <p className="text-slate-400">
              Test creation, question upload, pricing and publishing
              will be connected to the secure backend in the next step.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
