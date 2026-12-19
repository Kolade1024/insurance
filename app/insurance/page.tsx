import type { Metadata } from "next";
import { BundleBuilder } from "../bundle-builder";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Insurance",
  description: "Eight policies, compared across carriers. Pick what you need and see the bundle price.",
};

export default function Page() {
  return (
    <Shell
      scene="drive"
      current="/insurance"
      title="Pick your policies"
      intro="Add what you need and watch the price change. Two or more policies earn a discount, and all eight earn the most."
    >
      <section className="block" aria-label="Build your bundle">
        <BundleBuilder />
      </section>
    </Shell>
  );
}
