# BC International Group — website

Static website for BC International Group LLC in English (`/`) and Polish (`/pl/`): a one-page landing page plus Terms and Conditions and Privacy Policy pages in both languages.
It uses plain HTML, CSS and vanilla JavaScript, with no framework and no build step required to host it.

## Structure

```
index.html            English page
pl/index.html         Polish page
terms/, privacy/      English legal pages
pl/regulamin/, pl/polityka-prywatnosci/   Polish legal pages
pl.html               Redirect from the old Polish URL to /pl/
css/styles.css        All styles (self-hosted fonts, base layer, component classes)
js/main.js            Mobile menu, contact dialog, stats counters, card animations, globe
assets/fonts/         Inter, Inter Tight, Montserrat (woff2, latin + latin-ext)
assets/logos/         Brand and partner logos (SVG)
assets/icons/         Favicons, touch icon, car icon
robots.txt, sitemap.xml, site.webmanifest
```

## Before going live

1. **Custom domain:** canonical URLs, hreflang, Open Graph and the sitemap point to `https://bcintgroup.com/`.
   For GitHub Pages, add a `CNAME` file containing `bcintgroup.com` and set the DNS records, or host the folder on any static host.
2. **Contact form:** the form currently shows the thank-you screen only.
   Put a form endpoint (for example from Formspree) in `data-endpoint=""` on `<form class="pop-f">` in both pages.
   The script then POSTs the fields (`name`, `company`, `email`, `message`) and shows the thank-you screen.
3. **Placeholders:** replace `[LICENSE NO.]` / `[NR LICENCJI]` with the dealer license number.
4. **Social links:** Facebook, Instagram and LinkedIn links in the footer still point to `#`.
5. **Legal pages:** the Terms and Conditions and Privacy Policy are drafts. Have them reviewed by a lawyer, and update the “Last updated” date when they change.
   If you add analytics, cookies or a form provider, describe them in the Privacy Policy.
6. **Open Graph image:** `assets/og-image.png` (1200×630) is a screenshot of the hero; replace it with a designed card if you have one.

## Notes

- All text is in the HTML, so the page works without JavaScript; JavaScript only adds motion and the dialog/menu.
- The animations respect `prefers-reduced-motion`, and they pause while off screen or in a background tab.
- The styles in `css/styles.css` use a cascade layer (`@layer base`) for the shared rules.
  The generated component classes (`hero-1`, `about-3`, …) are unlayered, so they always win over the base rules.
