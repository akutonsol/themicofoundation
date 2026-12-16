import LegalPage from "@/components/legal/LegalPage";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Refund Policy", description: "Donations to The Mico Foundation are non-refundable, except for errors reported within 30 days.", path: "/refund" });

export default function Page() {
  return <LegalPage page="refund" />;
}
