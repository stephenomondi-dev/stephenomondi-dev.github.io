# Portfolio deployment notes

The homepage remains `index.html`. Keep the `assets` folder beside it when uploading the site.

## Hosting the static site

The assistant cannot connect when `index.html` is opened directly as a `file://` URL. Browsers block network requests from that origin. Open the page through `localhost` or an `http` or `https` web address.

The homepage is plain HTML and can be hosted on a static host without PHP. The AI still needs a private endpoint somewhere, because the Groq key must not be exposed in browser JavaScript. This project now includes a Cloudflare Worker endpoint in `worker/index.js` for that purpose. It can run separately from the site host.

## Changing the production site URL

The single source of truth for the public site origin is `site-url.txt`. Keep it as an HTTPS origin only, with no trailing slash or path. Before uploading after a domain change, edit that one line and run this from the portfolio root in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\update-site-url.ps1
```

The script updates matching URLs in page canonicals, Open Graph metadata, JSON-LD, the sitemap, `robots.txt`, assistant references, and the Worker CORS configuration. Preview its changes first with `-WhatIf` if desired. Upload the updated portfolio files afterward. If the public domain changed, also deploy the updated Worker and configure permanent old-to-new page redirects, verify both domains in Search Console, submit the new sitemap, and use Change of Address. A hosting change that keeps the same public domain does not require a Search Console Change of Address.

## Deploying the assistant endpoint

1. Install Wrangler and sign in to the Cloudflare account that will host the endpoint.
2. From the `worker` folder, run `npx wrangler secret put GROQ_API_KEY` and enter the Groq key privately when prompted.
3. Set `ALLOWED_ORIGINS` in `worker/wrangler.toml` to the exact HTTPS origin of the new site. Include the protocol and do not add a path. Separate multiple origins with commas.
4. From the `worker` folder, run `npx wrangler deploy` and copy the HTTPS Worker URL it returns.
5. Paste that URL into the `portfolio-chat-endpoint` meta tag in `index.html`, then upload the static portfolio files to any HTTPS static host.

The Worker uses Groq's `openai/gpt-oss-120b` chat model with structured JSON responses. The Groq key stays in the Worker secret. [Cloudflare secrets guide](https://developers.cloudflare.com/workers/configuration/secrets/)

For local XAMPP development, leave the endpoint meta tag empty. The page then uses `api/chat.php`, which needs PHP 7.4 or later with cURL. That local PHP endpoint can read `GROQ_API_KEY` from the server environment or the protected sibling `stephen/config.php` file.

## Referral notifications

When a visitor accepts a referral, enters contact details, and checks the consent box, the browser sends the referral to Web3Forms with the existing access key from the enquiry form. The email includes the visitor's contact details, service interest, budget, timeline, a short assistant summary, the reason Stephen's input is needed, and the conversation transcript. The assistant does not email the conversation before the visitor agrees.

The assistant does not use an SMS or OTP service. Email is the primary notification because it can carry the full project context and let Stephen reply to the visitor.
