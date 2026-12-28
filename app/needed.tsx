/** A visible gap for something the client still has to supply. */
export function Needed({ children }: { children: string }) {
  return <span className="needed">[{children}]</span>;
}
