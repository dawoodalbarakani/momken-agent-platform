BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'momken_app') THEN
    CREATE ROLE momken_app
      LOGIN PASSWORD 'momken_app_dev'
      NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
$$;

GRANT CONNECT ON DATABASE momken_agents TO momken_app;
GRANT USAGE ON SCHEMA public TO momken_app;
GRANT SELECT, INSERT ON audit_events TO momken_app;

COMMIT;
