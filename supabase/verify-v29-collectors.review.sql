-- READ ONLY. Run first query; run the cron queries only if pg_cron is installed.
select extname from pg_extension where extname in ('pg_cron','pg_net');
-- Expected names, active flag and cadence (no command or secret values).
select jobid, jobname, schedule, active from cron.job
where jobname in ('bh-genesis-collect','bh-reality-daily');
select j.jobname, d.status, d.start_time, d.end_time
from cron.job_run_details d join cron.job j on j.jobid=d.jobid
where j.jobname in ('bh-genesis-collect','bh-reality-daily')
order by d.start_time desc limit 30;
-- Check actual collector records independently: a successful cron HTTP submission is not a successful Edge invocation.
select * from bh_genesis.runs limit 30;
select * from bh_reality.update_state;
