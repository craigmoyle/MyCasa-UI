import { describe, expect, test } from 'vitest'
import { appVersion } from './appVersion.js'

describe('app card version', () => {
	test.each([
		['linuxserver/sonarr:4.0.19', '4.0.19.2979-ls324', '4.0.19'],
		['linuxserver/jellyfin:12.2ubu2604-ls53', '12.2ubu2604-ls53', '12.2'],
		['portainer/portainer-ce:2.31.3', undefined, '2.31.3'],
		['linuxserver/tautulli:latest', 'v2.17.1-ls233', '2.17.1'],
		['lscr.io/linuxserver/radarr', '6.3.0.10514-ls316', '6.3.0.10514'],
		['ghcr.io/home-assistant/home-assistant:stable', '2026.12.1', '2026.12.1'],
		['postgres:16', '16.4', '16.4'],
		['postgres:16-alpine', undefined, '16-alpine'],
		['app:1.2.3@sha256:abc', undefined, '1.2.3'],
		['registry.local:5000/app', undefined, ''],
		['portainer/portainer-ce:latest', undefined, ''],
		[undefined, undefined, ''],
	])('%s with label %s shows "%s"', (image, label, expected) => {
		expect(appVersion({ image, image_version: label })).toBe(expected)
	})
})
