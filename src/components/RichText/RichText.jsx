// Renders stored plain text the way the published Review Details frame shows it
// (244427:59943): blank lines split paragraphs; lines starting "1. ", "2. " … form a
// numbered list. Props: text, empty (shown when text is blank).
import './RichText.css';

function blocks(text) {
  const out = [];
  for (const chunk of text.trim().split(/\n\s*\n/)) {
    let para = [];
    let list = null;
    const flushPara = () => {
      if (para.length) out.push({ type: 'p', text: para.join(' ') });
      para = [];
    };
    for (const raw of chunk.split('\n')) {
      const line = raw.trim();
      const item = line.match(/^\d+\.\s+(.*)$/);
      if (item) {
        flushPara();
        if (!list) out.push((list = { type: 'ol', items: [] }));
        list.items.push(item[1]);
      } else if (line) {
        list = null;
        para.push(line);
      }
    }
    flushPara();
  }
  return out;
}

export default function RichText({ text, empty = 'Not added yet.' }) {
  if (!text?.trim()) return <p className="rich-text__empty">{empty}</p>;
  return (
    <div className="rich-text">
      {blocks(text).map((b, i) =>
        b.type === 'ol' ? (
          <ol key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ol>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}
