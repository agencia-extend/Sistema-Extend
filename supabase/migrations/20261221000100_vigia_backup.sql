-- Vigia do backup (docs/06): todo dia às 9h15 (Brasília, 12h15 UTC) o servidor confere se chegou cópia nova do
-- backup ao Drive da agência nas últimas 36 h e, se não, avisa os administradores.
select cron.schedule('extend-backup-vigia', '15 12 * * *', $$select private.call_job('backup-check')$$);
