# Loyal Studio — Client Package Links

A free website on GitHub Pages with two pages:

| Page | Who uses it | What it does |
|---|---|---|
| `admin.html` | You (install it on your phone) | Type the client's name, date, time and venue → get a personal link → send it on WhatsApp |
| `index.html` | Your client (opens the link) | Shows their name, date, venue and your 3 packages; they add extras, see the total, and tap **Confirm on WhatsApp** |

There is no server or database. The client's details are packed inside the link itself, so links never expire and keep working even if you delete them from your list.

---

## 1. Before you publish: edit `js/config.js`

This is the only file you need to change.

1. **`whatsapp`**: your number with country code, digits only, e.g. `'919876543210'`.
2. **`phone`** and **`instagram`**: optional; leave `''` to hide them.
3. **`addons`**: the add-on prices are **samples**. Put your real prices in, then set `samplePrices: false`.
4. Packages, the comparison table, booking guidelines and the message you send to clients are all in this file too.

## 2. GitHub Pages

Repository: https://github.com/Loyalstudio-web/catalog-app (public)

1. On GitHub: **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → **Save**.
2. After about a minute the site is live at
   - Client page: https://loyalstudio-web.github.io/catalog-app/
   - Admin app: https://loyalstudio-web.github.io/catalog-app/admin.html
3. Any change you commit to `main` goes live within a minute or two.

If you ever move to a custom domain, update the `og:image` line in `index.html` (it holds the full site address for WhatsApp link previews).

## 3. Install the admin app on your phone

Open https://loyalstudio-web.github.io/catalog-app/admin.html

- **Android (Chrome):** tap **Install app** (or ⋮ → *Install app*).
- **iPhone (Safari):** Share → **Add to Home Screen**.

It opens like an app and works offline for creating links.

## 4. Daily use

1. Client enquires → open **Loyal Links** → fill name, date, venue (time, package and their number are optional).
2. **Create link** → **Send on WhatsApp** (or Copy / Share).
3. The client opens it, picks add-ons, and taps **Confirm on WhatsApp**. You receive their name, date, venue, package, add-ons and total.

The "Recent links" list is saved on that phone only.

## Good to know

- Anyone who has a client's link can see that client's name, date and venue, so only send it to them. Don't put private details in the name or venue fields.
- `admin.html` has no password. Anyone who finds it can only make links that show your own published prices.
- To change prices later, edit `js/config.js` on GitHub (✏️ pencil → Commit). Every link, old and new, shows the new prices.
- Test locally: run `python -m http.server 8765` in this folder and open `http://127.0.0.1:8765/admin.html`.
