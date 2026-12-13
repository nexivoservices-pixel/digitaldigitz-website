# DigitalDigitz website (Nexivo client build)

- Static homepage concept: index.html, css/home.css, js/home.js, img/. No build step.
- Repo: nexivoservices-pixel/digitaldigitz-website (private). Vercel project in the NEXIVO team, auto-deploys on push to main.
- Deploy rule: Vercel Hobby blocks unknown commit authors. Commit as the GitHub account's no-reply email (ID+nexivoservices-pixel@users.noreply.github.com). After each push, check a changed file returns 200 on the live URL; if not, look for "Blocked" in Vercel deployments.
- Keep noindex (meta robots + X-Robots-Tag in vercel.json) until the client approves.
- Live URL: (add after first deploy)
- Docs: "DigitalDigitz site audit" and "DigitalDigitz design direction" Claude docs; photo credits in img/ph/credits.csv.
