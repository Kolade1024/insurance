import Link from "next/link";
import { Icon } from "./icons";
import { Shell } from "./shell";

export default function NotFound() {
  return (
    <Shell
      scene="drive"
      title="This road ends here"
      intro="The page you're after moved or never existed."
      action={
        <Link className="btn btn-amber" href="/">
          Go to the home page <Icon name="arrowRight" />
        </Link>
      }
    />
  );
}
