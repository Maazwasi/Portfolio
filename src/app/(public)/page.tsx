import { getPublishedProjects, getSettings } from "@/lib/data";
import { InviteLanding } from "@/components/admin/invite-landing";
import { TrainExperience } from "@/components/train-experience";

export default async function Home() {
  const [settings, projects] = await Promise.all([getSettings(), getPublishedProjects()]);
  const featured = projects.filter((p) => p.featured);
  const displayProjects = featured.length ? featured : projects;

  return (
    <>
      <InviteLanding />
      <TrainExperience settings={settings} projects={displayProjects} />
    </>
  );
}
