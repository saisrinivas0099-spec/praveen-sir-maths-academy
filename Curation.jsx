
function MathText({ text = "" }) {
  const source = String(text || "");

  function renderMathPart(part, key) {
    if (
      part.startsWith("$$") &&
      part.endsWith("$$")
    ) {
      return (
        <BlockMath
          key={key}
          math={part.slice(2, -2).trim()}
          errorColor="#cc0000"
        />
      );
    }

    if (
      part.startsWith("\\[") &&
      part.endsWith("\\]")
    ) {
      return (
        <BlockMath
          key={key}
          math={part.slice(2, -2).trim()}
          errorColor="#cc0000"
        />
      );
    }

    if (
      part.startsWith("$") &&
      part.endsWith("$")
    ) {
      return (
        <InlineMath
          key={key}
          math={part.slice(1, -1).trim()}
          errorColor="#cc0000"
        />
      );
    }

    if (
      part.startsWith("\\(") &&
      part.endsWith("\\)")
    ) {
      return (
        <InlineMath
          key={key}
          math={part.slice(2, -2).trim()}
          errorColor="#cc0000"
        />
      );
    }

    return (
      <React.Fragment key={key}>
        {part}
      </React.Fragment>
    );
  }

  function renderLine(line, lineIndex) {
    const trimmed = line.trim();

    if (!trimmed) {
      return <br key={lineIndex} />;
    }

    // Entire line is display mathematics
    if (
      (trimmed.startsWith("$$") && trimmed.endsWith("$$")) ||
      (trimmed.startsWith("\\[") && trimmed.endsWith("\\]"))
    ) {
      return renderMathPart(trimmed, lineIndex);
    }

    // Explicitly formatted equations
    const parts = trimmed.split(
      /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g
    );

    if (parts.length > 1) {
      return (
        <div
          key={lineIndex}
          style={{ margin: "4px 0", lineHeight: 1.8 }}
        >
          {parts.map((part, index) =>
            renderMathPart(part, `${lineIndex}-${index}`)
          )}
        </div>
      );
    }

    // Detect raw LaTeX commands without delimiters
    const latexPattern =
      /\\(?:frac|dfrac|tfrac|sqrt|sum|prod|int|lim|sin|cos|tan|cot|sec|cosec|log|ln|alpha|beta|gamma|theta|lambda|mu|pi|sigma|infty|cdot|times|div|pm|mp|leq|geq|neq|approx|equiv|left|right|begin|end|overline|underline|vec|hat|bar|binom|text|mathrm|partial|nabla|Delta|omega|degree)\b/;

    const match = trimmed.match(latexPattern);

    if (match) {
      const position = match.index;
      const before = trimmed.slice(0, position).trim();
      const mathPart = trimmed.slice(position).trim();

      return (
        <div
          key={lineIndex}
          style={{ margin: "5px 0", lineHeight: 1.8 }}
        >
          {before && (
            <span style={{ marginRight: 5 }}>
              {before}
            </span>
          )}

          {before ? (
            <InlineMath
              math={mathPart}
              errorColor="#cc0000"
            />
          ) : (
            <BlockMath
              math={mathPart}
              errorColor="#cc0000"
            />
          )}
        </div>
      );
    }

    return (
      <div key={lineIndex} style={{ lineHeight: 1.8 }}>
        {trimmed}
      </div>
    );
  }

  return (
    <div className="math-text">
      {source
        .split(/\r?\n/)
        .map((line, index) => renderLine(line, index))}
    </div>
  );
}
