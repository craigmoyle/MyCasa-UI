# MyCasa-UI: release notes

Released versions are described in the [README](../README.md). This file has the details of the changes (newest first).

## v0.5.5

Updates list, phone home screen, contrast and keyboard fixes.

## v0.5.4

Private data folders, stronger password storage, account-only shares and UI fixes.

## v0.5.3

Security and data-safety fixes.

## v0.5.2

Redundant code removed: nothing you used changes.

## v0.5.1

The new-drive card no longer shows NaN, links to casaos.io pages are gone, and unused code is removed.

## v0.5.0

Moved to Vue 3 (Vue 2 is end of life), with Buefy 1.0.2, Vue Router 4, Vuex 4 and Vue I18n 11. Built to look and behave as 0.4.37 did. The memory limit in an app's settings is now a plain slider.

## v0.4.37

Internal: the UI is built with Vite instead of Vue CLI, ahead of Vue 3. No visible change intended. The oldest supported Safari is now 14.

## v0.4.36

Internal: add-ons replaced by the browser's own features or small local code ahead of Vue 3 (sockets, HTML sanitizing, animations, full-window terminal and logs, tooltips and pop-ups, scrolling, file saving, clock). Some panels resize without an animation.

## v0.4.35

Removed: the built-in file transfer, the Word/Excel/PDF viewers (the browser previews or downloads these files), the custom video and music players (the browser's own are used), code editor error checking, the feedback and contact links, the Syncthing card, the search bar, Google Drive/OneDrive/Dropbox and translations other than English. App descriptions and tips are plain Markdown.

## v0.4.34

App cards show the installed version: the image tag if it is a version number, else the image's version label.

## v0.4.33

Builds on Node 24. dompurify 3.5.2 and other dependency updates. swiper replaced by a built-in scroll-snap carousel: no click-and-drag with a mouse. Unused files and packages removed.

## v0.4.32

### The "Installing <App>" card closes after an update

- "Check then update" left the progress card on the dashboard for good. Updates report progress with the install events
  and end with `app:update-end`; the handler read `Properties.name`, which AppManagement never sends (it sends
  `app:name`). It removed a phantom card ("Installing NaN%") and left the real one. The update toast had the same typo.
- A card now closes on `-end` or `-error` (`src/store/progressCards.js`), progress that arrives later is ignored, and a
  card that hears nothing for 10 minutes is dropped (lost end event). Error cards stay until closed.
- Tests: `src/components/CoreService.spec.js` runs the real socket handlers (failed before the fix).
- Unchanged: after the pull the card keeps its last percentage until AppManagement's 60 s start-up watch ends.

## v0.4.31

### MyCasa branding

- Footer: a MyCasa wordmark (house glyph, lettering as SVG paths, no font needed) and "Based on CasaOS by IceWhale" replace
  the CasaOS logo and "Made with ❤️ by IceWhale and YOU!". Browser tab, noscript text, PWA name, the first-run screen, the
  terminal panel title and the app launch page say or show MyCasa.
- The Discord and Share buttons are gone (and the Share dialog). So is the "Smarten up your home" card, whose only action
  was a Discord invite, and the Discord sentence in the import tip.
- GitHub and the feedback panel open `craigmoyle/MyCasa`. The panel no longer sends `labels` in the URL (GitHub answers 404
  to that for users without triage rights); it needs `feedback.yml` in the MyCasa repository.
- `src/no-external-hosts.spec.js` fails if a `discord.gg` or `github.com/IceWhaleTech` link comes back.
- Still CasaOS: many strings in the UI and translations, and the documentation links to `wiki.casaos.io` and
  `awesome.casaos.io` (no MyCasa equivalent).

### The house glyph replaces the CasaOS cloud

- Favicon (`favicon.ico` 16/32/48, plus `favicon.svg`, now linked), apple-touch, PWA manifest and Windows tile icons, the
  icon on the dashboard notice cards, the app card loading placeholder and the device screens in FilesDrop.
- `release/icons.cjs` generates the sizes from `src/assets/img/logo/mycasa-glyph.svg` (the docker command is in its header;
  `@resvg/resvg-js` is installed in the container only). The FilesDrop device drawings were edited once by hand.
- Removed: `casa-white.svg`, `safari-pinned-tab.svg`, `favicon-16x16.png`, `favicon-32x32.png` (nothing used the last three).
- Unchanged: the App Store and Files tiles, third-party app icons.
- A browser may keep showing the old favicon until its cache is cleared.

### No share buttons after an update

The "Update completed" dialog shows the change log only. Facebook, Twitter and Reddit buttons, their text, colours and the
`vue-social-sharing` dependency are gone.

### "Please sign in again" stayed on the dashboard

The notice shown on the login page after an update now closes when you sign in.

### Custom Install and Import no longer lose `$`

Needs the AppManagement change (see its notes). What you type in the form, or what a compose file or `docker run` command
says, is now written escaped (`$$`), except references to CasaOS variables (`$PUID`, `$PGID`, `$TZ`, `$AppID`,
`$DefaultUserName`, `$DefaultPassword`, `$WEBUI_PORT`). A reference to any other variable in an imported file (`${FOO}`) is
shown and installed as that literal text; before, it installed as an empty value.

### Settings save no longer changes values

Reproduced in a browser on a v0.4.24 replica; needs the AppManagement change for `$` (see its notes).

- Double quotes were removed from environment values, and a long hex value left the form blank.
- **Save on a blank form rewrote the app without its command, volumes, ports and devices.** A port without a host port
  (`- "80"`) also blanked the form. If the form cannot be filled now, an error says so and Save is refused.
- Named volumes became `[object Object]`, so those apps could not be saved. Devices without a container path got
  `:undefined`, device permissions (`:r`) were dropped, and `hostname` was overwritten by the container name.
- Custom Install -> Import: list-style `KEY=a=b` kept only `a` (base64 padding lost); a bare `KEY` blanked the form.
- A failed Save showed "is OK" next to the error. Now only the error. A Save that used the local image because the pull
  failed shows a warning.

In Settings the form shows the value the container gets (`$`, not `$$`).

Not changed: network aliases and fixed addresses of a service are still dropped by the form (seen in the code, not tried).

## v0.4.30

### The update dialog hung after a successful update

The update stops every service for about 2 minutes, and the restarted UserService has a new signing key, so no old token is valid.
The first request then got 401. The axios interceptor posted a refresh, which also got 401 and queued itself, so it never settled and
`isRefreshing` stayed true. The logout redirect went to the lazy `Login` route, whose hashed chunk the update had deleted (`ChunkLoadError`),
so the page stayed on the dashboard with every later log poll queued. When the old chunk was still cached, the redirect worked but
nothing said that the update had finished.

- `src/utils/updateMonitor.js` follows the update with plain `fetch`, once a second. It shows "restarting" with the elapsed time,
  decides from the log markers, or from 401 on both the log and the refresh for 5 seconds, then reloads the whole page to the login
  screen. After 15 minutes it stops and offers a Reload button.
- The interceptor never queues the refresh request, rejects waiting requests when the refresh fails, and resets `isRefreshing`.
  This also affected normal sessions: after one refused refresh, the next expired token hung every request until a reload.
- The router reloads the page when a route chunk fails to load.
- After signing in, "Upgrade complete!" is shown only if no update is still needed. A rolled back update says it did not complete.
- The unused copy of the polling code in `UpdateCompleteModal.vue` is removed.
- The new strings are in `en_US.json` only.

The page that starts an update runs the code it loaded before the update. The update **to** the release set that brings this UI is
therefore still driven by the old dialog; the fix applies to updates started after a reload with v0.4.30.

## v0.4.29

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

### Files: show hidden files

The Files app dropped every name that starts with a dot after fetching the list (`FilePanel.vue`), with no way to see `.env` or `.config`
(upstream #1848). The API never hid them (checked: `GET /v1/folder?path=/DATA/hiddentest` returns all five entries, the UI showed two).

- New eye icon in the Files header (left of "Upload or create", tooltip "Show hidden files" / "Hide hidden files"). On: dotfiles and dot
  folders are listed (and can be opened); off: the list is exactly what it was. The choice is kept in `localStorage`
  (`casa_files_show_hidden`), **off by default**, and it applies to every folder. Toggling reloads the current folder.
- No backend change and no new API parameter: the filter was in the browser only, so there is nothing to validate server-side.
- Logic and persistence are in `src/utils/hiddenFiles.js` (`filterHidden`, `loadShowHidden`, `saveShowHidden`), tested in
  `hiddenFiles.spec.js` (default off, only the exact string `true` turns it on, unavailable storage does not throw).
- Only the "Show hidden files"/"Hide hidden files" labels exist in `en_US.json`; other languages fall back to English.
- Checked in a browser on a replica (Playwright, folder with `.env`, `.config/`, `.hidden-file`, `Photos/`, `visible.txt`): default
  shows 2 items (as before), toggle on shows 5, a reload keeps it, a hidden folder opens, toggle off hides again.
- Not changed: the sidebar tree and the "Location" list, the share and FilesDrop lists, and the icon in a mobile layout (not looked at).

### No calls to IceWhale or ZimaSpace hosts from the browser

- **News feed removed.** The dashboard used to fetch `https://blog-casaos.zimaspace.com/feed/...` when the "Show news feed" switch was on, and sent a device id and language in the URL. The fetch, the first-visit consent dialog, the settings switch, the store state and the two message-bus events are gone. The bottom bar always shows the logo and "Made with ❤️ by IceWhale and YOU!". A `rss_switch` value that is already saved in the user's `system` config is ignored.
- **Icon CDN removed.** The Custom Install form and the import panel used to fill the icon with `https://icon.casaos.io/main/all/<image>.png`. The icon is now empty, and the UI shows its bundled default app icon (`src/assets/img/app/default.svg`). Side effect: a custom app no longer gets an icon guessed from its image name; paste an icon URL if you want one.
- The "add a link app" panel used IceWhale's GitHub avatar as the icon; it now leaves the icon empty (bundled default).
- The three translation strings of the feed were removed from `src/assets/lang`.
- `src/no-external-hosts.spec.js` fails if one of these hosts comes back into `src`.

What the browser can still contact, besides the box itself: the app store host that the user configured (`craigmoyle.github.io` for the default store) and the icon, screenshot and thumbnail URLs that store apps and installed apps carry in their own data (for example `cdn.jsdelivr.net`, `raw.githubusercontent.com`). Docker Hub is queried only for the image-name autocomplete of Custom Install (`ComposeConfig.vue`). Links that open only on a click (Discord, GitHub, `wiki.casaos.io`, `awesome.casaos.io`, the search engines) are unchanged.
