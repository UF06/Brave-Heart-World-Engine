-- Read-only staging security verification. Run only in the dedicated BH World Engine project.
-- Expected: all rows in checks 1-3 show true for pass. Check 4 should list 14 registered collectors.
-- This does not test real JWT-based HTTP access or the scheduler; see RELEASE_V12.md.
-- 1. Client roles cannot use the private archive schema.
select r.role, not has_schema_privilege(r.role,'bh_genesis','USAGE') as pass
from (values ('anon'),('authenticated')) as r(role);
-- 2. All archive tables have RLS enabled and no direct client grants.
select c.relname, c.relrowsecurity as rls_enabled, r.role,
 not (has_table_privilege(r.role,c.oid,'SELECT') or has_table_privilege(r.role,c.oid,'INSERT') or
 has_table_privilege(r.role,c.oid,'UPDATE') or has_table_privilege(r.role,c.oid,'DELETE') or
 has_table_privilege(r.role,c.oid,'TRUNCATE') or has_table_privilege(r.role,c.oid,'REFERENCES') or
 has_table_privilege(r.role,c.oid,'TRIGGER')) and c.relrowsecurity as pass
from pg_class c join pg_namespace n on n.oid=c.relnamespace
cross join (values ('anon'),('authenticated')) as r(role)
where n.nspname='bh_genesis' and c.relkind in ('r','p') order by c.relname,r.role;
-- 3. BH RPCs cannot be executed by clients; service role can execute. Only BH functions are in scope.
select p.proname, pg_get_function_identity_arguments(p.oid) as arguments,
 not has_function_privilege('anon',p.oid,'EXECUTE') and
 not has_function_privilege('authenticated',p.oid,'EXECUTE') and
 has_function_privilege('service_role',p.oid,'EXECUTE') as pass
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('bh_claim','bh_finish','bh_status','bh_archive','bh_passport','bh_snapshot','bh_pulse','bh_archive_lab')
order by p.proname;
-- 4. Collection coverage. A registration does not prove successful collection.
select id,last_success,last_attempt,next_due,failures,count from bh_genesis.sources order by id;
