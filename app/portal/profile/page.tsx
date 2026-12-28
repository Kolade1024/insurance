import Link from "next/link";
import { Suspense } from "react";
import { profileOf } from "@/lib/agents";
import { requireUser } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { licencesOf } from "@/lib/users";
import { ActionForm } from "../../action-form";
import { AdminBar } from "../../admin/parts";
import { AgentCard } from "../../agent-card";
import { ProfileForm } from "../../profile-form";
import { saveMyProfile, takeDownMyProfile } from "../actions";

export default function Page() {
  return (
    <Suspense fallback={<p className="admin-wait">Loading your profile</p>}>
      <MyProfile />
    </Suspense>
  );
}

async function MyProfile() {
  const user = await requireUser("portal");
  const [{ draft, returned, live }, licences, { products }] = await Promise.all([profileOf(user.id), licencesOf(user.id), getContent()]);
  const places = licences.filter((l) => l.checked_at);
  const start = draft ?? live ?? { name: user.name, bio: "", languages: [], helps: [], photo: null };
  return (
    <>
      <AdminBar user={user} current="/portal/profile" />
      <main className="admin-main admin-narrow">
        <h1>My profile</h1>
        <p>Clients can read this on the website and ask for you by name. Your email address and phone number are never shown.</p>
        {(draft || live) && (
          <div className="admin-card">
            <h2>{returned ? "Needs a change" : draft ? "Waiting for the office to check it" : places.length ? "On the website" : "Approved"}</h2>
            {returned && <p>{returned}</p>}
            {draft && live && <p>Clients still see your earlier profile.</p>}
            {!places.length && <p>It will show on the website once we&apos;ve checked one of your licences.</p>}
            {live && !draft && places.length > 0 && (
              <p>
                <Link href="/find-an-agent">See it on the website</Link>
              </p>
            )}
            <AgentCard agent={start} products={products} places={places} />
          </div>
        )}
        <div className="admin-card">
          <h2>{draft || live ? "Change your profile" : "Create your profile"}</h2>
          <ProfileForm
            key={JSON.stringify(start)}
            action={saveMyProfile}
            submit="Send for approval"
            agree="I agree to show this on the public website, with the places where I'm licensed. I can take it down at any time."
            start={start}
            products={products}
          />
        </div>
        {(draft || live) && (
          <div className="admin-card">
            <h2>Take it down</h2>
            <p>This removes your profile and photo from the website and deletes them. You can still be given requests.</p>
            <ActionForm action={takeDownMyProfile} submit="Take down my profile" busy="Removing" look="outline" />
          </div>
        )}
      </main>
    </>
  );
}
