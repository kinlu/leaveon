# LeaveOn website

Source of https://leaveon.kinlu.dev/, the site for LeaveOn, a Mac menu bar app that keeps a MacBook working with the lid closed.

Plain HTML, CSS and JavaScript, served by Cloudflare Workers static assets. To preview locally:

```bash
python3 -m http.server 8765
```

To publish:

```bash
npx wrangler deploy
```

Pushing to `main` does not update the site. `wrangler.jsonc` holds the domain, and only the files listed in `.assetsignore` are published, so add new pages there.

GitHub Pages stays on, with the domain in `CNAME`, only so that the old address, kinlu.github.io/leaveon, redirects to the new one.

Questions and bug reports about the app: open an issue here.
