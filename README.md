# Mamma In Cucina

A one-page site for Mamma In Cucina — an Italian kitchen on Gouraud Street,
Gemmayze, Beirut.

Static files. No build step, no framework, no dependencies.

```
index.html
css/site.css     styles below the hero
css/hero.css     the hero
js/site.js       nav, menu tabs, EN/AR, scroll reveals
js/hero.js       the hero scroll animation
assets/          photography
```

## Run it locally

```bash
python -m http.server 8899
```

Then open `http://localhost:8899`. Serve it — opening `index.html` directly from
the file system will block the fonts and images.

## Notes

- Menu, prices, hours, phone and address are taken from the restaurant's own
  published menu and its Google Business listing.
- Bilingual English / Arabic with a full right-to-left flip.
- Respects `prefers-reduced-motion`: the hero renders as a still photograph and
  every animation is disabled.
- Tested at 375px, 768px and 1440px.

---

Built by [AMX Web](https://instagram.com/amx_websites), Beirut.
