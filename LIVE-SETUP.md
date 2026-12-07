# Switching on live cursors + the visit counter

The code is already in `index.html`. It stays switched off until you add a free Supabase project.
Preview it any time with fake visitors: open your site with `?livedemo` at the end of the URL.

## 1. Create the Supabase project (free)
1. Sign up at supabase.com → **New project** (any name, pick the Mumbai region for India).
2. Open **SQL Editor** → **New query**, paste this, and press **Run**:

```sql
create table if not exists public.visits (id int primary key default 1, n bigint not null default 0);
insert into public.visits (id, n) values (1, 0) on conflict do nothing;
alter table public.visits enable row level security;   -- nobody can edit the number directly

create or replace function public.bump_visits(inc boolean)
returns bigint language sql security definer set search_path = public as $$
  update public.visits set n = n + (case when inc then 1 else 0 end) where id = 1 returning n;
$$;
grant execute on function public.bump_visits(boolean) to anon;
```

3. Go to **Project Settings → API**. Copy the **Project URL** and the **anon public** key.

## 2. Paste them into the site
In `index.html`, search for `const LIVE =` (near the bottom) and fill it in:

```js
const LIVE = { url: 'https://YOUR-PROJECT.supabase.co', key: 'YOUR-ANON-PUBLIC-KEY' };
```

The anon key is meant to be public, so it's safe in a GitHub Pages site. Never paste the `service_role` key.

## 3. Push to GitHub
Commit and push. Open the site in two browser windows and move the mouse in one: the other shows your cursor with your name.

## How it behaves
- Each visitor gets a friendly name and colour (like "Sunny Panda"), remembered on their device. Clicking the counter pill lets them type their own name.
- The counter shows people on the site right now plus total visits (each browser counts once).
- Cursors are placed where they are on the page, so you only see people who are looking at the same part of the day as you.
- Phones and tablets show other people's cursors and the counter, but don't send a cursor (there's no mouse).
- If Supabase is unreachable, the pill simply doesn't appear and the site works as normal.
