# Customer Zero Playbook

Solo founders on Reddit (Feb 15, 2026 thread) keep shipping "cool" products that still sit at zero customers. This micro-tool gives them a 30-day execution plan, scripts, and a lightweight pipeline tracker to break out of that loop.

## What it does

- **Context intake** – capture product promise, target persona, primary pain, and channels.
- **Auto sprint plan** – instant 4-week cadence with math on how many conversations, trials, and outreach reps are required to close the first ACV.
- **Script kit** – generates channel-ready outreach copy, a discovery spine, and experiment ideas tailored to the inputs.
- **Micro pipeline CRM** – localStorage-backed tracker that lets founders log contacts/stages without opening HubSpot.
- **Email capture** – `/api/subscribe` endpoint writes to `data/subscribers.json` so we can follow up with users (swap for a real ESP in production).
- **Analytics** – Plausible snippet (pointed to `customerzero.thalorlabs.com`) is already embedded.

## Getting started

```bash
cd projects/customer-zero-playbook
npm install
npm run dev        # or: node server.js
```

By default the Express server listens on `4173` and serves the static UI from `public/`.

## File map

```
projects/customer-zero-playbook/
├─ server.js                 # Express server + subscribe endpoint
├─ data/subscribers.json     # Local email capture store
├─ public/
│  ├─ index.html             # UI + Plausible + layout
│  ├─ styles.css             # Simple dark mode system
│  └─ app.js                 # Sprint logic, tracker state, fetch calls
└─ README.md
```

## Next steps (nice-to-haves)

1. Pipe email capture into Loops or Customer.io so the list isn’t local-only.
2. Swap localStorage tracker for a shared sqlite or Airtable table so mentors can review progress.
3. Add CSV export + weekly email recap.
4. Deploy to Render/Fly + point Plausible domain to the actual hostname.
