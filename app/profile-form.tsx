import { BIO_MAX, type Profile } from "@/lib/profiles";
import { ActionForm, type State } from "./action-form";
import { TextField } from "./fields";
import { PhotoField } from "./photo-field";

export function ProfileForm({ action, submit, agree, start, products }: { action: (state: State, form: FormData) => Promise<State>; submit: string; agree: string; start: Profile; products: { slug: string; name: string }[] }) {
  return (
    <ActionForm action={action} submit={submit} busy="Saving" className="admin-form">
      <PhotoField key={start.photo} current={start.photo} />
      <TextField name="name" label="Name clients see" defaultValue={start.name} />
      <div className="field">
        <label htmlFor="bio">Introduction</label>
        <textarea id="bio" name="bio" rows={5} required maxLength={BIO_MAX} defaultValue={start.bio} aria-describedby="bio-note" />
        <p className="note" id="bio-note">
          Two or three sentences. Leave out phone numbers, email addresses and links.
        </p>
      </div>
      <TextField name="languages" label="Languages" defaultValue={start.languages.join(", ")} hint="Separate them with commas." />
      <fieldset className="choice">
        <legend>
          Helps with<small> (optional)</small>
        </legend>
        <div className="choices">
          {products.map((p) => (
            <label key={p.slug}>
              <input type="checkbox" name="helps" value={p.slug} defaultChecked={start.helps.includes(p.slug)} />
              <span>{p.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="consent">
        <label>
          <input type="checkbox" name="agree" value="yes" required />
          <span>{agree}</span>
        </label>
      </div>
    </ActionForm>
  );
}
