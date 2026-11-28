-- ============================================================================
-- Prayer wall + German page text
-- Run once in Supabase → SQL Editor. Safe to run again.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Prayer requests: record whether the person agreed to the prayer wall.
--    Nothing submitted before this change is treated as agreeing.
-- ----------------------------------------------------------------------------
alter table public.prayer_requests add column if not exists wall_consent boolean not null default false;
alter table public.prayer_requests add column if not exists wall_show_name boolean not null default false;

-- ----------------------------------------------------------------------------
-- 2. Prayer wall posts. A separate table on purpose: the public can read it,
--    and it only holds what an admin chose to publish — never an email
--    address, and no link back to the private request.
-- ----------------------------------------------------------------------------
create table if not exists public.prayer_wall (
  id uuid primary key default gen_random_uuid(),
  display_name text check (display_name is null or char_length(display_name) <= 60),
  body text not null check (char_length(body) between 1 and 1000),
  prayed_count integer not null default 0,
  is_visible boolean not null default true,
  is_answered boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.prayer_wall enable row level security;

drop policy if exists "Public can read visible prayer wall posts" on public.prayer_wall;
create policy "Public can read visible prayer wall posts"
  on public.prayer_wall for select
  using (is_visible = true or public.is_admin());

drop policy if exists "Admins can manage the prayer wall" on public.prayer_wall;
create policy "Admins can manage the prayer wall"
  on public.prayer_wall for all
  using (public.is_admin()) with check (public.is_admin());

-- The private request remembers which wall post was made from it.
alter table public.prayer_requests
  add column if not exists wall_post_id uuid references public.prayer_wall (id) on delete set null;

-- "I prayed" button. Visitors can't update the table directly; this function
-- only ever adds one to the count of a visible post.
create or replace function public.pray_for(post_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.prayer_wall
     set prayed_count = prayed_count + 1
   where id = post_id and is_visible = true
  returning prayed_count;
$$;

revoke all on function public.pray_for(uuid) from public;
grant execute on function public.pray_for(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. German versions of the page text edited in the admin panel.
--    Empty German fields fall back to the English text.
-- ----------------------------------------------------------------------------
alter table public.homepage_content add column if not exists hero_heading_de text;
alter table public.homepage_content add column if not exists hero_subheading_de text;
alter table public.homepage_content add column if not exists welcome_message_de text;
alter table public.homepage_content add column if not exists memory_verse_text_de text;
alter table public.homepage_content add column if not exists memory_verse_reference_de text;

alter table public.about_content add column if not exists who_we_are_text_de text;
alter table public.about_content add column if not exists vision_text_de text;
alter table public.about_content add column if not exists mission_text_de text;
alter table public.about_content add column if not exists values_text_de text;
alter table public.about_content add column if not exists believe_text_de text;

alter table public.new_here_content add column if not exists heading_de text;

alter table public.site_settings add column if not exists footer_tagline_de text;

-- Fill in German only where the English is still the original default text,
-- so a translation never sits next to English someone has since rewritten.
update public.homepage_content set hero_heading_de = 'Willkommen bei Christ Embassy Nürnberg'
  where hero_heading_de is null and hero_heading = 'Welcome to Christ Embassy Nürnberg';
update public.homepage_content set hero_subheading_de = 'Ein Ort der Liebe, des Glaubens & der Gegenwart Gottes'
  where hero_subheading_de is null and hero_subheading = 'A Place of Love, Faith & God''s Presence';
update public.homepage_content set welcome_message_de = 'Christ Embassy Nürnberg ist eine lebendige Gemeinde, in deren Mitte Christus steht. Unser Anliegen ist es, Menschen für Jesus zu gewinnen, Gläubige im Glauben aufzubauen und durch Gottes Wort Leiter hervorzubringen.'
  where welcome_message_de is null and welcome_message = 'Christ Embassy Nürnberg is a dynamic, Christ-centered church committed to winning souls, building believers, and raising leaders through the Word of God.';
update public.homepage_content set
    memory_verse_text_de = 'Rufe mich an, so will ich dir antworten und will dir anzeigen große und gewaltige Dinge, die du nicht weißt.',
    memory_verse_reference_de = 'Jeremia 33,3'
  where memory_verse_text_de is null and memory_verse_reference = 'Jeremiah 33:3';

update public.about_content set who_we_are_text_de = 'Christ Embassy Nürnberg ist eine lebendige Gemeinde, in deren Mitte Christus steht. Unser Anliegen ist es, Menschen für Jesus zu gewinnen, Gläubige im Glauben aufzubauen und durch Gottes Wort Leiter hervorzubringen. Wir gehören zu einem weltweiten Dienst, der von Pastor Chris Oyakhilome gegründet wurde, und es ist unsere Leidenschaft, unsere Stadt und die Nationen mit Gottes Liebe zu erreichen.'
  where who_we_are_text_de is null and who_we_are_text like 'Christ Embassy Nürnberg is a dynamic, Christ-centered church%Pastor Chris Oyakhilome, and we are passionate about impacting our city and the nations with God''s love.';
update public.about_content set vision_text_de = 'Das Evangelium von Christus zu allen Nationen zu bringen.'
  where vision_text_de is null and vision_text = 'To reach out with the Gospel of Christ to all nations.';
update public.about_content set mission_text_de = 'Menschen für Jesus gewinnen, Gläubige aufbauen und Leiter hervorbringen.'
  where mission_text_de is null and mission_text = 'To win souls, build believers, and raise leaders.';
update public.about_content set values_text_de = 'Liebe, Exzellenz, Integrität, Glaube & Dienst.'
  where values_text_de is null and values_text = 'Love, excellence, integrity, faith & service.';
update public.about_content set believe_text_de = 'Wir glauben an die absolute Wahrheit des Wortes Gottes, an die Kraft des Gebets, an den Heiligen Geist und an ein Leben, das Christus widerspiegelt.'
  where believe_text_de is null and believe_text = 'We believe in the absolute truth of God''s Word, in the power of prayer, in the Holy Spirit, and in living a life that reflects Christ.';

update public.new_here_content set heading_de = 'Was soll ich anziehen?'
  where heading_de is null and heading = 'What should I wear?';

update public.site_settings set footer_tagline_de = 'Ein Ort der Liebe, des Glaubens und der Gegenwart Gottes.'
  where footer_tagline_de is null and footer_tagline = 'A place of love, faith and God''s presence.';
