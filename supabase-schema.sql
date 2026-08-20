create table if not exists public.site_content (
  id integer primary key check (id = 1),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

create policy "Anyone can read published content"
  on public.site_content for select using (true);

create policy "Only the owner can publish content"
  on public.site_content for insert
  with check ((auth.jwt() ->> 'email') = 'rhyder.n2010@gmail.com');

create policy "Only the owner can update content"
  on public.site_content for update
  using ((auth.jwt() ->> 'email') = 'rhyder.n2010@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'rhyder.n2010@gmail.com');

insert into public.site_content (id, content) values (1, '{"hero":{"category":"Latest","title":"Trade rumours surge between rival clubs","snippet":"Tigers star eyeing off Eagles position after retirement","meta":"Updated today","link":"article2.html"},"articles":[{"category":"Injury Update","title":"Star Midfielder Cleared for Finals Return","excerpt":"Scans confirm no structural damage following Saturday''s heavy collision late in the fourth quarter.","meta":"2 Hours Ago","image":"Harley.jpeg","link":"article1.html"},{"category":"Trade Whispers","title":"Blockbuster Trade Deal Inches Closer Before Deadline","excerpt":"Multiple key draft picks are on the table as negotiations enter their final crucial stage.","meta":"4 Hours Ago","image":"Merret.jpeg","link":"article2.html"},{"category":"Tactics & Analysis","title":"How Pressure Football Transformed the Top Four","excerpt":"A breakdown of the tactical shifts that reshaped the ladder contenders this season.","meta":"6 Hours Ago","image":"Voss.jpeg","link":"article3.html"}]}')
on conflict (id) do nothing;