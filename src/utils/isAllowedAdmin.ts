export function isAllowedAdmin(email?: string | null): boolean {
  const rawAdminEmails = import.meta.env.VITE_ADMIN_EMAILS as string | undefined;
  if (!rawAdminEmails || !rawAdminEmails.trim()) {
    return false;
  }

  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) {
    return false;
  }

  const allowedEmails = rawAdminEmails
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  if (allowedEmails.length === 0) {
    return false;
  }

  return allowedEmails.includes(normalizedEmail);
}
