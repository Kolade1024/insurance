/** Text staff have written. A blank line starts a new paragraph. */
export const Paragraphs = ({ text }: { text: string }) =>
  text.split(/\n{2,}/).filter(Boolean).map((part, i) => (
    <p key={i} className="written">
      {part}
    </p>
  ));

/** The body of the privacy and terms pages. */
export const Clauses = ({ items }: { items: { title: string; text: string }[] }) =>
  items.map((c) => (
    <section key={c.title}>
      <h2>{c.title}</h2>
      <Paragraphs text={c.text} />
    </section>
  ));
