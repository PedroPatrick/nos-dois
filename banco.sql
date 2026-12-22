-- Nós dois: cole tudo no SQL Editor do Supabase e clique em Run.
-- As tabelas ficam fechadas; só as funções abaixo leem ou gravam, e todas exigem o segredo do casal.
-- Localização, mensagens e fotos chegam aqui já criptografadas pelo celular.
create table if not exists public.casal (id int primary key default 1 check (id = 1), token text not null, bat_m text not null, bat_f text not null);
create table if not exists public.estado (quem text primary key check (quem in ('m','f')), loc text, loc_em timestamptz, bat int, bat_em timestamptz);
create table if not exists public.msg (id bigint generated always as identity primary key, quem text not null check (quem in ('m','f')), c text not null check (length(c) < 2000000), em timestamptz not null default now());
create table if not exists public.alerta (id bigint generated always as identity primary key, quem text not null check (quem in ('m','f')), tipo text not null check (tipo in ('som','sos')), c text check (length(c) < 5000), em timestamptz not null default now(), visto_em timestamptz, fim_em timestamptz);
insert into public.estado (quem) values ('m'), ('f') on conflict do nothing;
alter table public.casal enable row level security;
alter table public.estado enable row level security;
alter table public.msg enable row level security;
alter table public.alerta enable row level security;
revoke all on public.casal, public.estado, public.msg, public.alerta from public, anon, authenticated;

create or replace function public.nd_hash(t text) returns text language sql immutable set search_path = '' as
$$ select encode(sha256(convert_to(t, 'UTF8')), 'hex') $$;

create or replace function public.nd_ok(t text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.casal where token = public.nd_hash(t)) then raise exception 'acesso negado' using errcode = '42501'; end if;
end $$;

-- O primeiro celular registra o casal. Depois disso, ninguém mais consegue criar outro.
create or replace function public.nd_entrar(t text, bm text, bf text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if length(t) < 40 then raise exception 'segredo curto'; end if;
  insert into public.casal (id, token, bat_m, bat_f) values (1, public.nd_hash(t), public.nd_hash(bm), public.nd_hash(bf)) on conflict do nothing;
  perform public.nd_ok(t);
end $$;

create or replace function public.nd_ler(t text, desde bigint) returns json language plpgsql security definer set search_path = '' as $$
begin
  perform public.nd_ok(t);
  return json_build_object(
    'agora', now(),
    'min', (select min(id) from public.msg),
    'est', (select json_agg(e) from public.estado e),
    'msg', (select coalesce(json_agg(x order by x.id), '[]') from (select * from public.msg where id > desde order by id desc limit 60) x),
    'al', (select coalesce(json_agg(a order by a.id), '[]') from public.alerta a where a.fim_em is null and a.em > now() - case a.tipo when 'som' then interval '60 seconds' else interval '24 hours' end));
end $$;

create or replace function public.nd_local(t text, q text, c text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.nd_ok(t);
  if length(c) > 5000 then raise exception 'grande demais'; end if;
  update public.estado set loc = c, loc_em = now() where quem = q;
end $$;

create or replace function public.nd_enviar(t text, q text, c text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.nd_ok(t);
  insert into public.msg (quem, c) values (q, nd_enviar.c);
end $$;

create or replace function public.nd_apagar(t text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.nd_ok(t);
  delete from public.msg where true;
end $$;

create or replace function public.nd_alertar(t text, q text, tp text, c text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.nd_ok(t);
  update public.alerta set fim_em = now() where quem = q and tipo = tp and fim_em is null;
  insert into public.alerta (quem, tipo, c) values (q, tp, nd_alertar.c);
end $$;

create or replace function public.nd_visto(t text, a bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.nd_ok(t);
  update public.alerta set visto_em = now() where id = a and visto_em is null;
end $$;

create or replace function public.nd_encerrar(t text, a bigint) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.nd_ok(t);
  update public.alerta set fim_em = now() where id = a;
end $$;

-- Usada pelo app Atalhos. O código dela só serve para gravar a bateria de uma pessoa.
create or replace function public.nd_bateria(codigo text, nivel numeric) returns void language plpgsql security definer set search_path = '' as $$
declare q text;
begin
  select case public.nd_hash(codigo) when bat_m then 'm' when bat_f then 'f' end into q from public.casal;
  if q is null then raise exception 'acesso negado' using errcode = '42501'; end if;
  update public.estado set bat = round(least(100, greatest(0, nivel))), bat_em = now() where quem = q;
end $$;

revoke execute on function public.nd_ok(text) from public, anon, authenticated;
grant execute on function public.nd_entrar(text,text,text), public.nd_ler(text,bigint), public.nd_local(text,text,text), public.nd_enviar(text,text,text), public.nd_apagar(text), public.nd_alertar(text,text,text,text), public.nd_visto(text,bigint), public.nd_encerrar(text,bigint), public.nd_bateria(text,numeric) to anon;
notify pgrst, 'reload schema';
