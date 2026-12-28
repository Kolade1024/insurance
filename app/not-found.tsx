import Link from "next/link";
import { Shell } from "./shell";

export default function NotFound() {
  return (
    <Shell
      title="Page not found"
      intro="The link may be old, or the address may have a typo."
      action={
        <Link className="btn btn-gold" href="/">
          Go to the home page
        </Link>
      }
    />
  );
}
