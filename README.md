# Loyal Studio — Client Package Links

An admin-only tool on GitHub Pages. It has two pages:

| Page | Who uses it | What it does |
|---|---|---|
| `index.html`, the landing page | You (install it on your phone) | Type the client's name, date, time and venue → get a personal link → send it on WhatsApp |
| `view.html?c=…` | Your client (opens the link) | Shows their name, date, venue and your 3 packages; they add extras, see the total, and tap **Confirm on WhatsApp** |

There is no public catalog. `view.html` opened without a personal link only shows a short note and a WhatsApp button.

There is no server or database. The client's details are packed inside the link itself, so links never expire and keep working even if you delete them from your list.

---

## 1. Settings: `js/config.js`

This is the only file you need to change.

1. **`whatsapp`**: your number with country code, digits only (currently `917010952592`).
2. **`phone`** and **`instagram`**: optional; leave `''` to hide them.
3. **`addons`**: the add-on prices are **samples**. Put your real prices in, then set `samplePrices: false`.
4. Packages, the comparison table, booking guidelines and the message you send to clients are all in this file too.

## 2. GitHub Pages

Repository: https://github.com/Loyalstudio-web/catalog-app (public). Pages: **Settings → Pages** → Deploy from branch `main`, folder `/ (root)`.

- Admin app (landing page): https://loyalstudio-web.github.io/catalog-app/
- Client links look like: `https://loyalstudio-web.github.io/catalog-app/view.html?c=…`

Any change you commit to `main` goes live within a minute or two. If you ever move to a custom domain, update the `og:image` line in `view.html` (it holds the full site address for WhatsApp link previews).

## 3. Install the admin app on your phone

Open https://loyalstudio-web.github.io/catalog-app/

- **Android (Chrome):** tap **Install app** (or ⋮ → *Install app*).
- **iPhone (Safari):** Share → **Add to Home Screen**.

It opens like an app, straight into the link generator, and works offline for creating links.

## 4. Daily use

1. Client enquires → open **Loyal Links** → fill name, date, venue (time, package and their number are optional).
2. **Create link** → **Send on WhatsApp** (or Copy / Share).
3. The client opens it, picks add-ons, and taps **Confirm on WhatsApp**. You receive their name, date, venue, package, add-ons and total.

The "Recent links" list is saved on that phone only.

## Good to know

- Anyone who has a client's link can see that client's name, date and venue, so only send it to them. Don't put private details in the name or venue fields.
- The admin page has no password. Anyone who finds it can only make links that show your own published prices.
- To change prices later, edit `js/config.js` on GitHub (✏️ pencil → Commit). Every link, old and new, shows the new prices.
- Links made before the admin page moved (`…/catalog-app/?c=…`) are forwarded to `view.html` automatically.
- Test locally: run `python -m http.server 8765` in this folder and open `http://127.0.0.1:8765/`.
