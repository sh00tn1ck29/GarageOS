import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';

// Reproduce the parts of Supabase Auth and the initial grants that the
// migrations use. The project creates its own tables, policies and RPCs.
const bootstrap = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid());
  create function auth.uid() returns uuid language sql stable as $$
    select coalesce(
      nullif(current_setting('request.jwt.claim.sub', true), ''),
      nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'
    )::uuid
  $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

async function sqlFiles(directory) {
  const root = new URL('./' + directory + '/', import.meta.url);
  const names = await readdir(root);
  return names
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .map((name) => new URL(name, root));
}

test('GarageOS database', async (t) => {
  // Always start empty. This runner does not use a connection string or .env.
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(bootstrap);

  for (const migration of await sqlFiles('migrations')) {
    t.diagnostic('Applying ' + migration.pathname.split('/').at(-1));
    await db.exec(await readFile(migration, 'utf8'));
  }

  const suites = await sqlFiles('tests');
  if (!suites.length) throw new Error('No SQL test suites found.');
  for (const suite of suites) {
    await t.test(suite.pathname.split('/').at(-1), async () => {
      try {
        await db.exec(await readFile(suite, 'utf8'));
      } catch (error) {
        // A failed assertion leaves the SQL test's transaction aborted.
        await db.exec('rollback');
        throw error;
      }
    });
  }
});
