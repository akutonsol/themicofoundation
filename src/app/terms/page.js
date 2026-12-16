import LegalPage from "@/components/legal/LegalPage";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Terms and Conditions", description: "The terms for using The Mico Foundation website and making donations.", path: "/terms" });

export default function Page() {
  return <LegalPage page="terms" />;
}
