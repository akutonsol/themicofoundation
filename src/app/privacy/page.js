import LegalPage from "@/components/legal/LegalPage";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Privacy Policy", description: "How The Mico Foundation collects, uses and protects personal information from donors and visitors.", path: "/privacy" });

export default function Page() {
  return <LegalPage page="privacy" />;
}
