# MyCasa-UI: release notes

Released versions are described in the [README](../README.md). This file collects what is on `main` but not yet in a release.

## Unreleased

### Dependencies

Applies the triage batch for the open Dependabot alerts (all in the semver range of the existing Vue 2.7 app; no Vue 3-only major).

| Package | From | To |
|---|---|---|
| `axios` (the app's own) | 0.28.1 | 0.36.0 |
| `axios` (generated `@icewhale/*-openapi` clients, override) | 1.7.8 | 1.22.0 |
| `@tiptap/*` | 2.10.3 | 2.27.x (also pulls `prosemirror-view` 1.45) |
| `dompurify` under `vue-dompurify-html` (override, the wrapper declares `^2.3.4`) | 2.5.9 | 3.5.0 |
| `socket.io-parser` (override, under `socket.io-client` 2.5) | 3.3.4 | 3.3.6 |
| `js-yaml` | 4.1.0 | 4.3.x |
| `lodash` (+ `jshint`'s copy, override) | 4.17.21 | 4.18.x |
| `qs` | 6.13.1 | 6.16+ |
| `validator` | 13.12.0 | 13.15.x |
| `yaml` | 1.10.2 | 1.10.3 |

- `dompurify` is no longer a direct dependency: only the news feed imported it. `vue-dompurify-html` only calls `sanitize` and `addHook`, which dompurify 3 keeps; I checked the directive in a browser (script, `onerror`, `javascript:` and `onclick` are stripped, `href` and `target` kept).
- `fast-xml-parser` is gone from the lockfile with `rss-to-json` (see below).
- Still open: `swiper` 5.4.5 (needs a carousel replacement), `music-metadata`/`file-type` (needs `music-metadata` 11), `nanoid` 4, `parseuri`, `vue`/`vue-i18n` (Vue 2 is EOL). See the triage notes for why they are not reachable.

### No calls to IceWhale or ZimaSpace hosts from the browser

- **News feed removed.** The dashboard used to fetch `https://blog-casaos.zimaspace.com/feed/...` when the "Show news feed" switch was on, and sent a device id and language in the URL. The fetch, the first-visit consent dialog, the settings switch, the store state and the two message-bus events are gone. The bottom bar always shows the logo and "Made with ❤️ by IceWhale and YOU!". A `rss_switch` value that is already saved in the user's `system` config is ignored.
- **Icon CDN removed.** The Custom Install form and the import panel used to fill the icon with `https://icon.casaos.io/main/all/<image>.png`. The icon is now empty, and the UI shows its bundled default app icon (`src/assets/img/app/default.svg`). Side effect: a custom app no longer gets an icon guessed from its image name; paste an icon URL if you want one.
- The "add a link app" panel used IceWhale's GitHub avatar as the icon; it now leaves the icon empty (bundled default).
- The three translation strings of the feed were removed from `src/assets/lang`.
- `src/no-external-hosts.spec.js` fails if one of these hosts comes back into `src`.

What the browser can still contact, besides the box itself: the app store host that the user configured (`craigmoyle.github.io` for the default store) and the icon, screenshot and thumbnail URLs that store apps and installed apps carry in their own data (for example `cdn.jsdelivr.net`, `raw.githubusercontent.com`). Docker Hub is queried only for the image-name autocomplete of Custom Install (`ComposeConfig.vue`). Links that open only on a click (Discord, GitHub, `wiki.casaos.io`, `awesome.casaos.io`, the search engines) are unchanged.
