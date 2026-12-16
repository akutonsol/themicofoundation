import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProjectOverview from "@/components/projects/ProjectOverview";
import { client, queries } from "@/sanity/lib/sanity";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({ title: 'Project overview', description: 'An overview of The Mico Foundation projects, their funding progress and their impact on The Mico University College.', path: "/project-overview" });

export default async function ProjectOverviewPage() {
  const [overview, projects] = await Promise.all([
    client.fetch(queries.projectOverview),
    client.fetch(queries.projects),
  ]);

  return (
    <>
      <Navbar />
      <main>
        <ProjectOverview overview={overview} projects={projects} />
      </main>
      <Footer />
    </>
  );
}
