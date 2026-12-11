/**
 * Supabase service role configuration, read from the environment.
 *
 * A service_role key bypasses row level security: it is not a scoped API key,
 * it is the database. A copy committed to the repository is a full credential
 * for every table. One previously lived in three files here, in a public
 * repository, so it has been removed and the key rotated.
 *
 * If you are tempted to add a fallback literal so that something "works
 * locally", put the value in .env.local instead. That file is gitignored.
 *
 * Values are read at call time rather than at module scope, so a missing
 * variable fails the one request that needs it with a clear message, instead
 * of failing the build or, worse, falling back to a committed secret.
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to .env.local for local work, or to the ` +
        `deployment environment. It must never be committed to the repository.`,
    );
  }
  return value;
}

/** The project URL, for example https://your-project.supabase.co */
export function supabaseUrl(): string {
  return required('NEXT_PUBLIC_SUPABASE_URL');
}

/** The service_role key. Server side only: never expose this to the browser. */
export function serviceKey(): string {
  return required('SUPABASE_SERVICE_ROLE_KEY');
}
