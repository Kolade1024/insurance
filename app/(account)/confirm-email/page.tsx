import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm } from "../../action-form";
import { confirmEmail } from "../actions";

export const metadata: Metadata = { title: "Confirm your email", referrer: "no-referrer" };

export default function Page({ searchParams }: PageProps<"/confirm-email">) {
  return (
    <div className="admin-card admin-login">
      <h1>Confirm your email</h1>
      <Suspense>
        <Confirm searchParams={searchParams} />
      </Suspense>
      <p>
        <Link href="/login">Go to sign in</Link>
      </p>
    </div>
  );
}

/** Uses a button because some mail systems open every link in a message, which would use the link up. */
async function Confirm({ searchParams }: Pick<PageProps<"/confirm-email">, "searchParams">) {
  const token = String((await searchParams).token ?? "");
  return <ActionForm action={confirmEmail.bind(null, token)} submit="Confirm my email" busy="Confirming" look="gold" closeWhenDone />;
}
