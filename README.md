# Mesai Takip

This repository contains the deployed Mesai Takip web application snapshot and its supporting browser-side modules.

## Application

- Existing public application URL: https://mesai-takip-yeni.vercel.app/
- The main interface bundle is a compiled production asset; the original React/Vite source project and package manifest are not present in this repository.
- Static helper modules are kept at the repository root.
- Run `bash build.sh` to assemble the static files into `dist/`. No package.json is required by this build script.

## Supabase backend

The application uses the existing Supabase project `dtimfuvwzfuidyggnuxu` (Mesai Takip, eu-central-1) for authentication, database access, and Edge Functions.

The `supabase/` directory mirrors the deployed Edge Function sources and their JWT settings so backend code is version-controlled alongside the frontend. The sources were copied from the active project deployments on 2026-12-22:

| Function | Deployed version | JWT verification |
|---|---:|---|
| register-user | 1 | off |
| ai-assistant | 15 | on |
| shift-notifier | 3 | off |
| mark-attended | 1 | off |
| shift-reminders | 5 | off |
| admin-dashboard | 7 | off |

The project already contains the application's tables and policies. This repository mirror does not recreate, reset, or migrate production data.

### Deploying an Edge Function

Use the Supabase CLI after reviewing the target project and function source. For example:

```sh
supabase functions deploy ai-assistant --project-ref dtimfuvwzfuidyggnuxu
```

Do not commit secrets. Configure server-side values such as `SUPABASE_SERVICE_ROLE_KEY` as Supabase Edge Function secrets. The browser application may use only the project's publishable key.

## Hosting

This repository does not configure or change a hosting provider, custom domain, DNS, or production deployment target. The existing application URL is documented above and is not changed by repository updates.
