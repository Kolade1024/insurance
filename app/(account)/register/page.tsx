import type { Metadata } from "next";
import Link from "next/link";
import { PASSWORD_MIN } from "@/lib/passwords";
import { isLive } from "@/lib/site";
import { ActionForm } from "../../action-form";
import { PlaceField, TextField } from "../../fields";
import { register } from "../actions";

export const metadata: Metadata = { title: "Create an agent account" };

export default function Page() {
  return (
    <div className="admin-card admin-login">
      <h1>Create an agent account</h1>
      <p>For agents who already hold an insurance licence. We check it with the regulator before we approve your account.</p>
      {!isLive && (
        <p className="test-note">
          <b>Test form.</b> This website isn&apos;t open for business yet. Please use made-up details, not real ones.
        </p>
      )}
      <ActionForm action={register} submit="Create account" busy="Creating account" className="admin-form" closeWhenDone>
        <TextField name="name" label="Full name" autoComplete="name" hint="As it appears on your licence." />
        <TextField name="email" label="Email" type="email" autoComplete="username" />
        <TextField name="phone" label="Phone" type="tel" autoComplete="tel" maxLength={40} />
        <PlaceField label="Where are you licensed?" />
        <TextField name="number" label="Licence number" maxLength={60} hint="You can add other provinces or states later." />
        <TextField name="password" label="Password" type="password" autoComplete="new-password" minLength={PASSWORD_MIN} maxLength={200} hint={`At least ${PASSWORD_MIN} characters.`} />
        <input className="trap" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="consent">
          <label>
            <input type="checkbox" name="agree" value="yes" required />
            <span>
              I agree that Everora Life may check my licence and contact me about my account. See our <Link href="/privacy">privacy page</Link>.
            </span>
          </label>
        </div>
      </ActionForm>
      <p>
        Not licensed yet? <Link href="/become-an-agent">See how to become an agent</Link>
      </p>
    </div>
  );
}
