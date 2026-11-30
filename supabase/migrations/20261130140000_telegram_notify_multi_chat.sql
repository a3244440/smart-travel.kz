-- tg_notify: в секрете telegram_chat_id можно перечислить несколько чатов через запятую.
-- Старый триггер applications_notify_telegram (настроен 5.10.2026 вручную) убран, чтобы заявки не дублировались.
create or replace function public.tg_notify(p_text text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_token text;
  v_chats text;
  v_chat  text;
begin
  select decrypted_secret into v_token from vault.decrypted_secrets where name = 'telegram_bot_token';
  select decrypted_secret into v_chats from vault.decrypted_secrets where name = 'telegram_chat_id';
  if v_token is null or v_chats is null then return; end if;
  for v_chat in select trim(x) from regexp_split_to_table(v_chats, ',') x where trim(x) <> '' loop
    perform net.http_post(
      url     := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
      body    := jsonb_build_object('chat_id', v_chat, 'text', p_text, 'disable_web_page_preview', true),
      headers := '{"Content-Type":"application/json"}'::jsonb,
      timeout_milliseconds := 20000  -- Telegram иногда отвечает дольше 5 с (значение pg_net по умолчанию)
    );
  end loop;
exception when others then
  raise warning 'tg_notify: %', sqlerrm;
end $$;
revoke all on function public.tg_notify(text) from public, anon, authenticated;

drop trigger if exists applications_notify_telegram on public.applications;
