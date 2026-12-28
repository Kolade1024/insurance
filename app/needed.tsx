/** A visible gap for something the client still has to supply. */
export function Needed({ children }: { children: string }) {
  return <span className="needed">[{children}]</span>;
}

/** Text staff have written, or the visible gap until they do. */
export function Paragraphs({ text, need }: { text: string; need: string }) {
  if (!text)
    return (
      <p>
        <Needed>{need}</Needed>
      </p>
    );
  return text.split(/\n{2,}/).map((part, i) => (
    <p key={i} className="written">
      {part}
    </p>
  ));
}
