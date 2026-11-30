-- Заявки с конструктора сертификата (/umra-sertifikat): перед скачиванием PDF человек оставляет телефон.
create table public.cert_leads (
  id bigint generated always as identity primary key,
  created timestamptz not null default now(),
  phone text not null,
  phone_norm text not null,
  recipient text not null default '',
  from_name text not null default '',
  passengers text not null default '',
  format text not null default '',
  status text not null default 'new' check (status in ('new','contacted','done'))
);
create index cert_leads_created_idx on public.cert_leads (created desc);
alter table public.cert_leads enable row level security;
create policy "managers select cert_leads" on public.cert_leads for select to authenticated using ((select public.is_manager()));
create policy "managers update cert_leads" on public.cert_leads for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "managers delete cert_leads" on public.cert_leads for delete to authenticated using ((select public.is_manager()));

-- Клиент: оставить телефон (без прямого доступа к таблице). Повтор с того же номера за 10 минут не создаёт новую заявку.
create or replace function public.submit_cert_lead(p_phone text, p_recipient text, p_from text, p_passengers text, p_format text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  v_norm text := public.norm_phone(p_phone);
  v_id bigint;
begin
  if length(v_norm) < 10 then raise exception 'phone required'; end if;
  select id into v_id from public.cert_leads where phone_norm = v_norm and created > now() - interval '10 minutes'
    order by created desc limit 1;
  if v_id is not null then
    update public.cert_leads set recipient = left(coalesce(p_recipient, ''), 80), from_name = left(coalesce(p_from, ''), 80),
      passengers = left(coalesce(p_passengers, ''), 120), format = left(coalesce(p_format, ''), 40) where id = v_id;
    return v_id;
  end if;
  insert into public.cert_leads (phone, phone_norm, recipient, from_name, passengers, format)
  values (left(trim(p_phone), 30), v_norm, left(coalesce(p_recipient, ''), 80), left(coalesce(p_from, ''), 80),
          left(coalesce(p_passengers, ''), 120), left(coalesce(p_format, ''), 40))
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.submit_cert_lead(text, text, text, text, text) from public;
grant execute on function public.submit_cert_lead(text, text, text, text, text) to anon, authenticated;

create or replace function public.cert_leads_notify() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.tg_notify(concat_ws(E'\n',
    '🎁 Сертификат на Умру — новая заявка',
    'Телефон: ' || new.phone,
    case when new.recipient <> '' then 'Кому: ' || new.recipient end,
    case when new.from_name <> '' then 'От кого: ' || new.from_name end,
    case when new.passengers <> '' and new.passengers <> new.recipient then 'Пассажиры: ' || new.passengers end,
    case when new.format <> '' then 'Формат: ' || new.format end,
    'WhatsApp: https://wa.me/7' || new.phone_norm));
  return new;
end $$;
revoke all on function public.cert_leads_notify() from public, anon, authenticated;
create trigger cert_leads_notify after insert on public.cert_leads
  for each row execute function public.cert_leads_notify();
