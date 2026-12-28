import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { brand } from "../content";
import { Needed } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Licences & registration",
  description: `Where ${brand.name} is licensed, and how to check a licence with the regulator.`,
};

const empty = [
  { region: "Canada", need: "VERIFIED LICENCE NUMBER REQUIRED" },
  { region: "United States", need: "VERIFIED LICENCE NUMBER REQUIRED" },
];

export default async function Page() {
  const { licences, contact } = await getContent();
  return (
    <Shell
      current="/licences"
      title="Licences & registration"
      intro="Insurance is regulated by each province and state. Here is where we're licensed and how you can check."
    >
      <section className="block">
        <h2>Our licences</h2>
        <div className="table-wrap licence-table" tabIndex={0} role="region" aria-label="Licence table">
          <table>
            <thead>
              <tr>
                <th scope="col">Province or state</th>
                <th scope="col">Licence holder</th>
                <th scope="col">Licence number</th>
                <th scope="col">Regulator</th>
              </tr>
            </thead>
            <tbody>
              {licences.map((l) => (
                <tr key={l.region + l.number}>
                  <th scope="row">{l.region}</th>
                  <td data-label="Licence holder">{l.holder}</td>
                  <td data-label="Licence number">{l.number}</td>
                  <td data-label="Regulator">{l.regulator}</td>
                </tr>
              ))}
              {licences.length === 0 &&
                empty.map((e) => (
                  <tr key={e.region}>
                    <th scope="row">{e.region}</th>
                    <td data-label="Licence holder"><Needed>LICENCE HOLDER REQUIRED</Needed></td>
                    <td data-label="Licence number"><Needed>{e.need}</Needed></td>
                    <td data-label="Regulator"><Needed>REGULATOR REQUIRED</Needed></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="block split">
        <h2>Company registration</h2>
        <div className="stack">
          <p>Legal name: {brand.legalName}</p>
          <p>
            {contact.registration || <Needed>REGISTRATION NUMBER AND JURISDICTION REQUIRED</Needed>}
          </p>
        </div>
      </section>
      <section className="block split">
        <h2>How to check a licence</h2>
        <div className="stack">
          <p>Ask the agent for their full name and licence number, then look them up on the regulator&apos;s own website.</p>
          <p>
            In Canada, find your provincial or territorial regulator through the{" "}
            <a href="https://www.ccir-ccrra.org/">Canadian Council of Insurance Regulators</a>.
          </p>
          <p>
            In the United States, find your state insurance department through the{" "}
            <a href="https://content.naic.org/state-insurance-departments">National Association of Insurance Commissioners</a>.
          </p>
        </div>
      </section>
    </Shell>
  );
}
