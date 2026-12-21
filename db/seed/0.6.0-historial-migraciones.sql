-- Paso a sansolea 0.6.0: el paquete lleva su historial en `sansolea_migrations`.
-- Hasta 0.5.x la demo aplicaba las migraciones del paquete en `d1_migrations`;
-- se copian aquí para que `solea migrate` no las reaplique. Idempotente.
CREATE TABLE IF NOT EXISTS sansolea_migrations(
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT UNIQUE,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
INSERT OR IGNORE INTO sansolea_migrations (name, applied_at)
  SELECT name, applied_at FROM d1_migrations
  WHERE name IN ('0001_forms.sql', '0002_files.sql', '0003_panel.sql', '0004_forms_index.sql',
    '0005_grants.sql', '0006_mail.sql', '0007_mail_account_names.sql', '0008_forms_annotations.sql',
    '0009_forms_multiple_labels.sql', '0010_mail_fallback.sql', '0011_mail_providers.sql')
  ORDER BY id;
