-- Correção de 20261206000200: o Postgres não aceita repetição acima de 255 em expressão regular ({1,1024} falhava
-- em toda gravação). O id do evento do Google continua só com letras, números, _ e -, até 1024 caracteres.
alter table public.google_calendar_items drop constraint google_calendar_items_google_event_id_check;
alter table public.google_calendar_items add constraint google_calendar_items_google_event_id_check
  check (google_event_id ~ '^[A-Za-z0-9_-]+$' and char_length(google_event_id) <= 1024);
