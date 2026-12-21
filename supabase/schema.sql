-- Rode este script no SQL Editor do seu projeto Supabase (free tier).
-- Cria a tabela que recebe as inscrições do Call for Papers e trava a
-- segurança: qualquer pessoa pode ENVIAR uma proposta (insert), ninguém
-- de fora consegue LER as propostas dos outros (sem policy de select).

create table if not exists public.speaker_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  city text,
  whatsapp text,
  bio text,
  talk_title text not null,
  abstract text not null,
  level text not null,
  format text,
  already_presented boolean not null default false,
  consent boolean not null default false
);

alter table public.speaker_submissions enable row level security;

create policy "public can insert with consent"
  on public.speaker_submissions
  for insert
  to anon
  with check (consent = true);
