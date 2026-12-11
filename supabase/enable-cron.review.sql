-- REVIEW ONLY. Run after deploying collect-world and setting BH_CRON_SECRET as an Edge Function secret.
-- Enable pg_cron and pg_net via Supabase dashboard. Create Vault secrets with these names:
-- bh_project_url (https://YOUR-PROJECT.supabase.co) and bh_cron_secret (same high-entropy secret).
-- Never paste secrets into a public repo. Stop the schedule using cron.unschedule('bh-genesis-collect').
select cron.schedule('bh-genesis-collect','* * * * *',$job$
 select net.http_post(url:=(select decrypted_secret from vault.decrypted_secrets where name='bh_project_url')||'/functions/v1/collect-world',
 headers:=jsonb_build_object('Content-Type','application/json','x-bh-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='bh_cron_secret')),
 body:='{}'::jsonb,timeout_milliseconds:=55000);
$job$);
