# Security policy — Mesai Takip

- Never commit real `.env` files, Supabase service-role/secret keys, VAPID private keys, JWT signing secrets, passwords, access/refresh tokens, or deployment credentials.
- Keep secrets only in the appropriate Vercel Environment Variables or Supabase Vault/Secrets.
- The browser may contain only the Supabase publishable key (or legacy anon key) protected by correctly configured Row Level Security.
- Never export user accounts, email addresses, passwords, attendance/shift records, payroll values, push subscriptions, or other personal data into this repository.
- Commit schema/migration/function source only after checking that it contains no real user data or secret values.
- Review dependency/source changes and deployment logs before promoting a preview to production.
