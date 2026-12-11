-- After deploying collect-reality; use existing Vault secrets from Genesis. 24h UTC.
select cron.schedule('bh-reality-daily','15 3 * * *',$job$
 select net.http_post(url:=(select decrypted_secret from vault.decrypted_secrets where name='bh_project_url')||'/functions/v1/collect-reality',headers:=jsonb_build_object('Content-Type','application/json','x-bh-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='bh_cron_secret')),body:='{}'::jsonb,timeout_milliseconds:=55000);
$job$);
