# MyCasa-UI

This is the MyCasa fork of IceWhale's [CasaOS-UI](https://github.com/IceWhaleTech/CasaOS-UI). [MyCasa](https://github.com/craigmoyle/MyCasa) is a maintained fork of CasaOS, which is end-of-life upstream. It is not affiliated with or endorsed by IceWhale.

The web UI of CasaOS, built with Vue. It is static files that the gateway serves; it talks to the services through the gateway and listens on the message bus for live updates.

## Version

v0.4.32, based on upstream tag `v0.4.25`. Release: [v0.4.32](https://github.com/craigmoyle/MyCasa-UI/releases/tag/v0.4.32); asset `linux-all-casaos-v0.4.32.tar.gz` (with a `.sha256` file next to it). Earlier: v0.4.31 (form fixes, MyCasa branding), v0.4.30 (update dialog no longer hangs), v0.4.29 (dependencies, hidden files), v0.4.28 (update toasts), v0.4.27 (image update awareness), v0.4.26 (Socket.IO token and dependency cleanup only).

## What MyCasa changed

- **Update toasts fixed (v0.4.28).** A failed app update now shows an error toast with the backend message (the handler used to read fields that do not exist). A compose app update no longer ends with the wrong "is the latest version!" toast: the list reloads and the toast says "Updated <app>" unless an `app:update-error` arrived for that app. The spinner is cleared on `app:update-end` and `app:update-error`.
- **Image update awareness (v0.4.27).** The UI reads `GET /v2/app_management/compose/updates` on load, every 30 minutes, when the `app:image-update-available` event arrives, and after an app update. App cards get an update badge with the image and current to latest in the tooltip; a tag-kind result says a newer version tag exists. The apps header shows "N updates available" and a "Check now" button, and the event raises a toast. If the endpoint answers 404, 501 or an error, all of it stays hidden.
- "Check then update" is also shown for uncontrolled apps that have an image update (the backend now updates them).
- **Socket.IO token (v0.4.26).** The message bus now requires a token from non-loopback callers. Browsers cannot set headers on a WebSocket, so the token is sent as the `token` query parameter, connected after login and token refresh and dropped on logout. **This UI needs MessageBus v0.4.18 or later for live updates to work with the token; an old UI with the new bus loses live updates.**
- Removed the dead `@icewhale/icewhale-files-openapi` dependency, pinned the IceWhale packages to the lockfile, added vitest.
- Reproducible build script and release workflow, Dependabot, actions on Node 24.
- **No calls to IceWhale or ZimaSpace hosts (v0.4.29).** The ZimaSpace news feed and the `icon.casaos.io` icon default are removed.
- **Show hidden files (v0.4.29).** An eye icon in the Files header lists dotfiles; off by default.
- **Dependency batch (v0.4.29).** axios, tiptap, dompurify 3, lodash and others raised for the open Dependabot alerts.
- **Update dialog no longer hangs (v0.4.30).** After a system update from the UI the dialog showed a spinner forever. It now says that the system is restarting and then opens the login page.
- **Settings, Import and install keep your values (v0.4.31).** Quotes, `$`, long hex values, named volumes, ports and devices survive the form; Save is refused if the form could not be filled. Needs AppManagement v1.3.7.
- **MyCasa branding (v0.4.31).** Footer, favicon and icons; the Discord and Share buttons are gone; GitHub and feedback open the MyCasa repository.
- Not changed: `awesome.casaos.io`, `wiki.casaos.io` and the GitHub links in the UI open only when you click them. See [release/NOTES.md](release/NOTES.md).

## Develop

Upstream's guide says Node 18 and pnpm 9.0.6; the release build uses Node 20.

```bash
pnpm install
pnpm dev      # dev server; to use a CasaOS server on your LAN, copy .env.dev to .env.dev.local and set VUE_APP_DEV_IP
pnpm test
pnpm build
```

## Build

`release/build.sh` runs the tests, builds, and writes `release/linux-all-casaos-<version>.tar.gz` and its `.sha256`. It uses Node 20 and pnpm 9.0.6 through corepack. In Docker:

```bash
docker run --rm -v "$PWD":/app -w /app node:20 bash release/build.sh
```

## Release

Push a tag `v*` that matches `release/VERSION`. The workflow `.github/workflows/release-craig.yml` builds the tarball and uploads it, with its `.sha256`, to the GitHub release for that tag. Upstream's workflows are disabled (`*.disabled`).

## Install and update

This component is installed as part of the MyCasa release set, not on its own. On an existing CasaOS install:

```bash
curl -fsSLo update.sh https://raw.githubusercontent.com/craigmoyle/MyCasa/main/update.sh
sudo bash update.sh --check
sudo bash update.sh
```

See the [MyCasa README](https://github.com/craigmoyle/MyCasa#readme) for scope, what is tested, rollback, and the other components.
Binaries, services, config paths (`/etc/casaos`, `/var/lib/casaos`), Go module paths and release asset names keep the CasaOS names on purpose, so existing installs and updates keep working.

## Credits and licence

CasaOS was created by IceWhale Technology and its contributors. MyCasa keeps upstream's history and licence: Apache License 2.0, in [LICENSE](LICENSE) (restored from upstream; it was missing from this repository until now). Not endorsed by IceWhale. Upstream: <https://github.com/IceWhaleTech/CasaOS-UI>.
