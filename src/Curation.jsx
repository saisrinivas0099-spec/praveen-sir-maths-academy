
import React, { useState } from "react";

export default function Curation() {
  const [questions, setQuestions] = useState([]);
  const [exam, setExam] = useState("TG IPE");
  const [chapter, setChapter] = useState("");
  const [type, setType] = useState("MCQ");
  const [question, setQuestion] = useState("");
  const [latex, setLatex] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [answer, setAnswer] = useState("A");
  const [solution, setSolution] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");

  function saveQuestion() {
    if (!chapter.trim() || !question.trim()) {
      alert("Enter Chapter and Question");
      return;
    }

    const item = {
      id: Date.now(),
      exam, chapter, type, question,
      latex, options, answer, solution, difficulty
    };

    setQuestions([...questions, item]);
    setQuestion("");
    setLatex("");
    setOptions(["", "", "", ""]);
    setSolution("");
    alert("Question Saved Successfully!");
  }

  return (
    <div style={{padding:24, maxWidth:1000, margin:"auto"}}>
      <h1>Online Question Curation</h1>
      <p>Praveen Sir Maths Academy</p>

      <h2>Question Editor</h2>

      <label>Exam</label>
      <select value={exam} onChange={e=>setExam(e.target.value)}>
        {["TG IPE","AP IPE","EAPCET","JEE Mains"].map(x=>
          <option key={x}>{x}</option>
        )}
      </select>

      <br/><br/>

      <label>Chapter</label>
      <input value={chapter}
        onChange={e=>setChapter(e.target.value)}
        placeholder="Enter Chapter Name"/>

      <br/><br/>

      <label>Question Type</label>
      <select value={type} onChange={e=>setType(e.target.value)}>
        {["MCQ","VSAQ","SAQ","LAQ"].map(x=>
          <option key={x}>{x}</option>
        )}
      </select>

      <br/><br/>

      <label>Difficulty</label>
      <select value={difficulty}
        onChange={e=>setDifficulty(e.target.value)}>
        {["Easy","Medium","Hard"].map(x=>
          <option key={x}>{x}</option>
        )}
      </select>

      <br/><br/>

      <label>Question</label>
      <textarea rows="4" value={question}
        onChange={e=>setQuestion(e.target.value)}
        placeholder="Type your question"/>

      <br/><br/>

      <label>Mathematical Equation (LaTeX)</label>
      <textarea rows="3" value={latex}
        onChange={e=>setLatex(e.target.value)}
        placeholder="Example: \int_0^1 x^2 dx"/>

      {type === "MCQ" && <>
        <h3>Options</h3>
        {options.map((o,i)=>
          <div key={i}>
            <label>{String.fromCharCode(65+i)}</label>
            <input value={o}
              onChange={e=>setOptions(
                options.map((v,j)=>j===i?e.target.value:v)
              )}
              placeholder={"Option "+String.fromCharCode(65+i)}/>
          </div>
        )}

        <br/>
        <label>Correct Answer</label>
        <select value={answer}
          onChange={e=>setAnswer(e.target.value)}>
          {["A","B","C","D"].map(x=>
            <option key={x}>{x}</option>
          )}
        </select>
      </>}

      <br/><br/>

      <label>Detailed Solution</label>
      <textarea rows="5" value={solution}
        onChange={e=>setSolution(e.target.value)}
        placeholder="Enter step-by-step solution"/>

      <br/><br/>

      <button onClick={saveQuestion}>
        Save Question
      </button>

      <hr/>

      <h2>Question Bank ({questions.length})</h2>

      {questions.map((q,i)=>
        <div key={q.id} style={{
          padding:15, marginBottom:12,
          border:"1px solid #ccc", borderRadius:8
        }}>
          <b>Q{i+1}. {q.question}</b>
          <p>{q.exam} | {q.chapter} | {q.difficulty}</p>
          {q.latex && <p>{q.latex}</p>}
          {q.type === "MCQ" && q.options.map((o,j)=>
            <p key={j}>{String.fromCharCode(65+j)}. {o}</p>
          )}
          <p>Answer: {q.answer}</p>
          <p>Solution: {q.solution}</p>
        </div>
      )}
    </div>
  );
}
