create extension if not exists pgcrypto;

create table public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create function public.is_portfolio_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.portfolio_admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  subtitle text,
  short_description text,
  overview text,
  problem_statement text,
  proposed_solution text,
  architecture text,
  technical_workflow text,
  implementation_details text,
  my_contribution text,
  technical_challenges text,
  results text,
  learnings text,
  category text,
  status text,
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  start_date date,
  end_date date,
  github_url text,
  live_demo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint project_dates_order check (end_date is null or start_date is null or end_date >= start_date),
  constraint github_is_https check (github_url is null or github_url ~ '^https://'),
  constraint demo_is_https check (live_demo_url is null or live_demo_url ~ '^https://')
);
create index projects_public_order on public.projects (sort_order, created_at desc) where published;
create index projects_category on public.projects (category) where published;
create trigger projects_updated before update on public.projects for each row execute function public.touch_updated_at();

create table public.project_technologies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  technology_name text not null check (char_length(technology_name) between 1 and 80),
  unique (project_id, technology_name)
);
create index project_technologies_project on public.project_technologies(project_id);

create table public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null unique,
  image_alt text not null default '',
  caption text,
  sort_order integer not null default 0
);
create index project_media_project_order on public.project_media(project_id, sort_order);

create table public.project_links (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  label text not null,
  url text not null check (url ~ '^https://'),
  unique(project_id, url)
);
create index project_links_project on public.project_links(project_id);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 320 and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  subject text not null check (char_length(subject) between 3 and 180),
  message text not null check (char_length(message) between 10 and 5000),
  created_at timestamptz not null default now(),
  read_status boolean not null default false
);
create index contact_messages_recent on public.contact_messages(created_at desc);

create table public.site_settings (
  id boolean primary key default true check (id = true),
  display_name text not null default 'WASI',
  professional_introduction text not null default 'Engineering ideas, thoughtfully built.',
  about_description text not null default 'This portfolio is taking shape. Explore the projects and technical interests here, and check back as the case studies develop.',
  email text,
  social_links jsonb not null default '{}'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  programming_languages jsonb not null default '[]'::jsonb,
  tools jsonb not null default '[]'::jsonb,
  education jsonb not null default '[]'::jsonb,
  learning_interests jsonb not null default '[]'::jsonb,
  technical_interests jsonb not null default '["Robotics and Autonomous Systems","Artificial Intelligence and Edge AI","Embedded Systems and IoT","Navigation and Sensor Fusion","Software Engineering","Full-stack Development"]'::jsonb,
  availability_status text,
  updated_at timestamptz not null default now()
);
create trigger settings_updated before update on public.site_settings for each row execute function public.touch_updated_at();
insert into public.site_settings (id) values (true);

alter table public.portfolio_admins enable row level security;
alter table public.projects enable row level security;
alter table public.project_technologies enable row level security;
alter table public.project_media enable row level security;
alter table public.project_links enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

create policy "admin membership self read" on public.portfolio_admins for select to authenticated using (user_id = (select auth.uid()));
create policy "published projects read" on public.projects for select to anon, authenticated using (published or public.is_portfolio_admin());
create policy "admin projects insert" on public.projects for insert to authenticated with check (public.is_portfolio_admin());
create policy "admin projects update" on public.projects for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "admin projects delete" on public.projects for delete to authenticated using (public.is_portfolio_admin());

create policy "technologies read" on public.project_technologies for select to anon, authenticated using (exists(select 1 from public.projects p where p.id = project_id));
create policy "technologies admin insert" on public.project_technologies for insert to authenticated with check (public.is_portfolio_admin());
create policy "technologies admin update" on public.project_technologies for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "technologies admin delete" on public.project_technologies for delete to authenticated using (public.is_portfolio_admin());
create policy "media read" on public.project_media for select to anon, authenticated using (exists(select 1 from public.projects p where p.id = project_id));
create policy "media admin insert" on public.project_media for insert to authenticated with check (public.is_portfolio_admin());
create policy "media admin update" on public.project_media for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "media admin delete" on public.project_media for delete to authenticated using (public.is_portfolio_admin());
create policy "links read" on public.project_links for select to anon, authenticated using (exists(select 1 from public.projects p where p.id = project_id));
create policy "links admin insert" on public.project_links for insert to authenticated with check (public.is_portfolio_admin());
create policy "links admin update" on public.project_links for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "links admin delete" on public.project_links for delete to authenticated using (public.is_portfolio_admin());
create policy "contact admin read" on public.contact_messages for select to authenticated using (public.is_portfolio_admin());
create policy "contact admin update" on public.contact_messages for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
create policy "contact admin delete" on public.contact_messages for delete to authenticated using (public.is_portfolio_admin());
create policy "settings public read" on public.site_settings for select to anon, authenticated using (true);
create policy "settings admin update" on public.site_settings for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Only the validated server action can submit messages; direct client table inserts have no policy.
create function public.submit_contact(p_name text, p_email text, p_subject text, p_message text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  if char_length(p_name) not between 2 and 120 or char_length(p_email) > 320
    or p_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or char_length(p_subject) not between 3 and 180 or char_length(p_message) not between 10 and 5000 then
    raise exception 'Invalid contact submission';
  end if;
  insert into public.contact_messages(name,email,subject,message)
  values (p_name,p_email,p_subject,p_message) returning id into result;
  return result;
end $$;
revoke all on function public.submit_contact(text,text,text,text) from public;
grant execute on function public.submit_contact(text,text,text,text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-media', 'project-media', false, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;
create policy "read published project media or admin" on storage.objects for select to anon, authenticated
using (bucket_id = 'project-media' and (public.is_portfolio_admin() or exists (
  select 1 from public.project_media m join public.projects p on p.id = m.project_id
  where m.storage_path = name and p.published
)));
create policy "admin media upload" on storage.objects for insert to authenticated
with check (bucket_id = 'project-media' and public.is_portfolio_admin());
create policy "admin media update" on storage.objects for update to authenticated
using (bucket_id = 'project-media' and public.is_portfolio_admin())
with check (bucket_id = 'project-media' and public.is_portfolio_admin());
create policy "admin media delete" on storage.objects for delete to authenticated
using (bucket_id = 'project-media' and public.is_portfolio_admin());

-- Seed drafts only. Editorial copy uses the project facts provided by the owner.
insert into public.projects (title,slug,subtitle,short_description,overview,proposed_solution,architecture,technical_workflow,category,published,sort_order) values
('SWARMX','swarmx','Intelligent Multi-AMR Fleet Coordination System','A ROS 2-based multi-agent autonomous mobile robot fleet coordination system for warehouse environments.','SWARMX coordinates five autonomous mobile robots in a Gazebo warehouse simulation. It combines distributed task allocation, peer-to-peer negotiation and fleet monitoring.','A custom deterministic warehouse graph uses A* for task routing. Robots negotiate right of way, detect obstacles with LiDAR and reroute dynamically.','ROS 2 multi-agent system with a warehouse route graph, LiDAR obstacle detection, TF2 and a web fleet dashboard. Nav2 is an optional overlay, not the controlling planner.','Task allocation → graph-based route selection → peer negotiation → obstacle detection and rerouting → fleet visualization.','Robotics',false,1),
('Intelligent Dead Reckoning','intelligent-dead-reckoning','Edge AI-Based Intelligent Dead Reckoning and GNSS-IMU Sensor Fusion','A positioning and navigation system designed to maintain positioning capability during GNSS outages.','The system detects GNSS outages and combines IMU-based dead reckoning with adaptive Extended Kalman Filter sensor fusion. An Edge AI MLP classifier supports the navigation workflow.','Maintain positioning capability when GNSS is unavailable through IMU-based estimation and adaptive fusion.','ROS 2 integration with GNSS, IMU, EKF, Edge AI MLP classification and a Leaflet visualization dashboard.','Detect GNSS outage → estimate motion from IMU → fuse estimates through adaptive EKF → classify with MLP → visualize navigation.','Navigation',false,2),
('SPIN','spin','Symbiotic Public Infrastructure Network','An AI-assisted civic infrastructure concept for aggregating public demand and improving communication with authorities.','SPIN is an intelligence and public-demand aggregation layer, rather than a conventional complaint portal. Citizens can report issues using text, voice or images with location context.','Aggregate supported issues, classify and route them to relevant departments while making progress visible to citizens.','Role-based dashboards for Department Officers, Field Officers and policymakers, with department isolation and issue tracking.','Citizen report → transcription and multilingual processing → classification → demand aggregation and voting thresholds → department routing → tracking.','Civic technology',false,3);

insert into public.project_technologies(project_id,technology_name)
select p.id, t.name from public.projects p join lateral (
  select unnest(case p.slug
    when 'swarmx' then array['ROS 2','Python','Gazebo','Linux','A* Path Planning','LiDAR','TF2','Web Dashboard']
    when 'intelligent-dead-reckoning' then array['Python','ROS 2','GNSS','IMU','EKF','MLP','Edge AI','Leaflet']
    else array['Python','Firebase','Firestore','AI/NLP','Web Development','Authentication'] end) as name
) t on true;
