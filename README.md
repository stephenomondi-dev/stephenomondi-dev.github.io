# Stephen Omondi portfolio

Static portfolio site published with GitHub Pages.

## Project structure

- `index.html` is the public page entry point.
- `assets/` contains the site's styles, scripts, and images.
- `worker/` contains the Cloudflare Worker used by the portfolio assistant. Configure provider credentials as Worker secrets in Cloudflare, not in this repository.
- `api/chat.php` is an optional PHP endpoint for PHP hosting. GitHub Pages does not run PHP; this site uses the Cloudflare Worker for chat.
- `DEPLOYMENT.md` contains deployment notes.

The contact and referral forms use Web3Forms. USD price references have approximate values in the HTML and update when a live exchange rate is available.

## Deploy the assistant

From the `worker` folder, run:

```powershell
npx.cmd wrangler deploy
```

Set `ALLOWED_ORIGINS` to the exact HTTPS origin serving the portfolio. Keep secrets in Cloudflare's Worker secret settings.
