# People Picker v2

Internal Next.js 14 application that surfaces Okta directory data through a lightweight search-oriented people picker.

## Getting started

```bash
npm install
npm run dev
```

Set the following environment variables before running the development server or deploying:

- `OKTA_DOMAIN` – Your Okta tenant domain, e.g. `example.okta.com`
- `OKTA_API_TOKEN` – API token with permissions to read users
- `TASK` – (optional) The task descriptor to display on diagnostic pages; defaults to `Build People Picker MVP based on Okta directory integration`.

## Available routes

- `/` – Demo page with the interactive People Picker component
- `/health` – Application health overview
- `/okta/ping` – Connectivity check against Okta
- `/dev/sample` – Displays a sample payload from Okta
- `/api/health` – Application heartbeat endpoint
- `/api/okta/ping` – Okta connectivity diagnostic
- `/api/people` – Search endpoint with caching
- `/api/people/sample` – Sample people data for development

## Tech stack

- Next.js 14 (App Router, TypeScript)
- Tailwind CSS with design tokens and shadcn/ui primitives
- Radix UI for accessible popovers, tooltips, and avatars

## One-time setup for Azure deploy

1. In Azure Portal, open your Web App "small-baboon-etg8d4hug3efbaan".
2. Click "Get publish profile", download the file.
3. In GitHub → Settings → Secrets and variables → Actions → New repository secret:
   - Name: AZUREAPPSERVICE_PUBLISHPROFILE
   - Value: paste ALL the XML from the publish profile.
4. Push to main (or re-run the workflow). The site will deploy automatically.
