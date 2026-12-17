import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import FoundationProjectsDeck from "@/components/projects/FoundationProjectsDeck"
import CompletedProjectsSection from "@/components/projects/CompletedProjectsSection"
import ProjectSponsorsSection from "@/components/projects/ProjectSponsorsSection"
import { pageMeta } from "@/lib/seo";


export const metadata = pageMeta({ title: 'Projects', description: 'Active and completed projects of The Mico Foundation, including Project Buxton Restore, solar power, water resources and scholarships.', path: "/projects" });

export default function ProjectsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#FFFDF9]">
        <FoundationProjectsDeck />
        <CompletedProjectsSection />
        <ProjectSponsorsSection />
      </main>
      <Footer />
    </>
  );
}
