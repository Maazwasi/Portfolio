-- PostgreSQL privileges and RLS are separate gates. Grant only operations the app uses;
-- policies in the initial migration decide which rows each role may access.
grant usage on schema public to anon, authenticated;

grant select on public.projects, public.project_technologies, public.project_media,
  public.project_links, public.site_settings to anon, authenticated;
grant insert, update, delete on public.projects, public.project_technologies,
  public.project_media, public.project_links to authenticated;
grant update on public.site_settings to authenticated;

grant select on public.portfolio_admins to authenticated;
grant select, update, delete on public.contact_messages to authenticated;
