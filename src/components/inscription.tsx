export function NameLines({ name }: { name: string }) {
  const breakAt = name.indexOf("（");
  if (breakAt <= 0) {
    return <span className="name-line">{name}</span>;
  }
  return (
    <>
      <span className="name-line">{name.slice(0, breakAt)}</span>
      <span className="name-line name-line-note">{name.slice(breakAt)}</span>
    </>
  );
}

const breakBefore = new Set(["（", "“", "《"]);
const breakAfter = new Set(["，", "。", "；", "、", "："]);

export function Phrases({ text }: { text: string }) {
  const parts: string[] = [];
  let buffer = "";
  for (const character of text) {
    if (breakBefore.has(character) && buffer) {
      parts.push(buffer);
      buffer = "";
    }
    buffer += character;
    if (breakAfter.has(character)) {
      parts.push(buffer);
      buffer = "";
    }
  }
  if (buffer) parts.push(buffer);
  return (
    <span className="phrase-row">
      {parts.map((part, index) => (
        <span className="phrase" key={`${index}-${part}`}>
          {part}
        </span>
      ))}
    </span>
  );
}

export function Clauses({ text }: { text: string }) {
  const parts: string[] = [];
  let buffer = "";
  for (const character of text) {
    if (character === "（" && buffer) {
      parts.push(buffer);
      buffer = character;
      continue;
    }
    buffer += character;
    if (character === "；") {
      parts.push(buffer);
      buffer = "";
    }
  }
  if (buffer) parts.push(buffer);
  return (
    <span className="clause-row">
      {parts.map((part) => (
        <span className="clause" key={part}>
          {part}
        </span>
      ))}
    </span>
  );
}
