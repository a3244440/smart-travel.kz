-- Уведомления в Telegram о новых заявках на визу.
-- Токен бота и id чата лежат в Vault: секреты telegram_bot_token и telegram_chat_id (в репозитории их нет).
-- Сообщение уходит асинхронно через pg_net: если Telegram недоступен, заявка всё равно сохраняется.

create or replace function public.tg_notify(p_text text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_token text;
  v_chat  text;
begin
  select decrypted_secret into v_token from vault.decrypted_secrets where name = 'telegram_bot_token';
  select decrypted_secret into v_chat  from vault.decrypted_secrets where name = 'telegram_chat_id';
  if v_token is null or v_chat is null then return; end if;
  perform net.http_post(
    url     := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
    body    := jsonb_build_object('chat_id', v_chat, 'text', p_text, 'disable_web_page_preview', true),
    headers := '{"Content-Type":"application/json"}'::jsonb
  );
exception when others then
  raise warning 'tg_notify: %', sqlerrm;  -- уведомление не должно ломать сохранение заявки
end $$;
revoke all on function public.tg_notify(text) from public, anon, authenticated;

create or replace function public.applications_notify() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_purpose text := case new.trip->>'purpose'
    when 'umrah' then 'Умра' when 'tourism' then 'Туризм'
    when 'cruise_umrah' then 'Круиз + Умра' when 'business' then 'Деловая'
    else coalesce(new.trip->>'purpose', '') end;
  v_people text;
  v_n int := coalesce(jsonb_array_length(new.travellers), 0);
begin
  select string_agg(trim(coalesce(t->'fields'->>'surname', '') || ' ' || coalesce(t->'fields'->>'given_names', '')), ', ')
    into v_people from jsonb_array_elements(coalesce(new.travellers, '[]'::jsonb)) t;
  perform public.tg_notify(concat_ws(E'\n',
    '🛂 Новая заявка на визу № ' || new.id,
    nullif(concat_ws(' · ', nullif(v_purpose, ''), case when v_n > 1 then v_n || ' чел.' end), ''),
    nullif(v_people, ''),
    case when coalesce(new.trip->>'arrival', '') <> '' then 'Въезд: ' || (new.trip->>'arrival')
         || coalesce(', ночей: ' || nullif(new.trip->>'nights', ''), '') end,
    nullif(concat_ws(' · ', nullif(new.trip->>'contact_name', ''), nullif(new.trip->>'phone', ''), nullif(new.trip->>'email', '')), ''),
    case when coalesce(new.trip->>'comment', '') <> '' then 'Пожелания: ' || left(new.trip->>'comment', 300) end,
    'Открыть: https://smart-travel.kz/admin'));
  return new;
end $$;
revoke all on function public.applications_notify() from public, anon, authenticated;

drop trigger if exists applications_notify on public.applications;
create trigger applications_notify after insert on public.applications
  for each row execute function public.applications_notify();
