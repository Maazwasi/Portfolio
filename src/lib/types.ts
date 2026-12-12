export type Project = {
  id: string; title: string; slug: string; subtitle: string | null;
  short_description: string | null; overview: string | null;
  problem_statement: string | null; proposed_solution: string | null;
  architecture: string | null; technical_workflow: string | null;
  implementation_details: string | null; my_contribution: string | null;
  technical_challenges: string | null; results: string | null; learnings: string | null;
  category: string | null; status: string | null; featured: boolean; published: boolean;
  sort_order: number; start_date: string | null; end_date: string | null;
  github_url: string | null; live_demo_url: string | null;
  created_at: string; updated_at: string;
};
export type Technology = { id: string; project_id: string; technology_name: string };
export type Media = { id: string; project_id: string; storage_path: string; image_alt: string; caption: string | null; sort_order: number };
export type ProjectLink = { id: string; project_id: string; label: string; url: string };
export type ProjectFull = Project & { project_technologies: Technology[]; project_media: Media[]; project_links: ProjectLink[] };
export type ContactMessage = { id: string; name: string; email: string; subject: string; message: string; created_at: string; read_status: boolean };
export type SiteSettings = {
  id: true; display_name: string; professional_introduction: string; about_description: string;
  email: string | null; social_links: Record<string, string>; skills: string[];
  programming_languages: string[]; tools: string[]; education: string[];
  learning_interests: string[]; technical_interests: string[];
  availability_status: string | null; updated_at: string;
};
