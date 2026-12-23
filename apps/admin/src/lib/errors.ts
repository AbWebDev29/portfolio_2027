interface ApiError { message: string; code?: string }

/** Plain-language text for a failed Supabase call; the original goes to the console. */
export function friendlyError(error: ApiError): string {
  console.error(error);
  const { message, code } = error;
  if (/fetch|network|load failed/i.test(message)) return "Could not reach the server. Check your connection and try again.";
  if (code === "PGRST301" || code === "PGRST303" || /jwt/i.test(message)) return "Your session has expired. Sign out and sign in again.";
  if (code === "42501" || /row-level security/i.test(message)) return "You don't have permission to do that. Sign out and sign in again.";
  if (code === "42703" || code === "PGRST204") return "The database is missing a field. Re-run supabase/schema.sql, then try again.";
  if (/maximum allowed size/i.test(message)) return "That image is over 5 MB. Use a smaller one.";
  if (/mime type/i.test(message)) return "That file type is not supported. Use PNG, JPEG, WebP or GIF.";
  return "Something went wrong. Your changes are still here, so try again.";
}
