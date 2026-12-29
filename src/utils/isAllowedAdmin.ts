export function getAllowedAdminEmails(): string[] {
  const rawAdminEmails = import.meta.env.VITE_ADMIN_EMAILS as string | undefined;
  if (!rawAdminEmails || !rawAdminEmails.trim()) {
    return [];
  }

  return rawAdminEmails
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdmin(email?: string | null): boolean {
  const allowedEmails = getAllowedAdminEmails();
  if (allowedEmails.length === 0) {
    return false;
  }

  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) {
    return false;
  }

  return allowedEmails.includes(normalizedEmail);
}
