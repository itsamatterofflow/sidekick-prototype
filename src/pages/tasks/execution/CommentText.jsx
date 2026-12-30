// Renders a comment doc (utils/richDoc.js): marks, lists, @mentions and # related comments
// (links to that comment's conversation). Props: doc, clamp (two lines, no links; list cards).
import { Link } from 'react-router';
import { comments, nameOf } from '../../../utils/commentStore.js';

function Inline({ node, clamp }) {
  if (node.mention) return <span className="c-mention">@{nameOf(node.mention)}</span>;
  if (node.ref) {
    const hit = clamp ? null : comments.all().find((c) => c.code === node.ref);
    return hit ? (
      <Link className="c-ref" to={hit.to}>
        #{node.ref}
      </Link>
    ) : (
      <span className="c-ref">#{node.ref}</span>
    );
  }
  let out = node.text;
  if (node.b) out = <strong>{out}</strong>;
  if (node.i) out = <em>{out}</em>;
  if (node.u) out = <u>{out}</u>;
  return out;
}

const line = (nodes, clamp) => nodes.map((n, i) => <Inline key={i} node={n} clamp={clamp} />);

export default function CommentText({ doc, clamp = false }) {
  if (clamp)
    return (
      <p className="c-text c-text--clamp">
        {doc.flatMap((b, i) =>
          (b.type === 'p' ? [b.c] : b.items).map((c, j) => (
            <span key={`${i}-${j}`}>{line(c, true)} </span>
          )),
        )}
      </p>
    );
  return (
    <div className="c-text">
      {doc.map((b, i) => {
        if (b.type === 'p') return <p key={i}>{b.c.length ? line(b.c) : <br />}</p>;
        const List = b.type;
        return (
          <List key={i}>
            {b.items.map((item, j) => (
              <li key={j}>{line(item)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
