# Packaging a web player

Administrators install web players from the admin panel (**Extensions → Web players**), by uploading a `.zip` or
giving its URL. One of them is the default and is served at `/`; every player is also served at `/players/<id>/`.
This guide describes the package. How a player talks to Arcanist is in the [client guide](README.md).

## The package

A `.zip` with the built player: static files only (HTML, JavaScript, CSS, images, fonts). The manifest
`arcanist-frontend.json` goes at the root of the archive, or inside a single top-level folder (as zipping a `dist`
folder usually produces).

```json
{
  "id": "my-player",
  "name": "My Player",
  "version": "1.2.0",
  "description": "A player for big screens.",
  "author": "Jane Doe",
  "license": "MIT",
  "homepage": "https://example.org/my-player",
  "minApiVersion": 1,
  "entry": "index.html"
}
```

| Field | Required | Meaning |
|---|---|---|
| `id` | Yes | 2–64 characters: lowercase letters, digits and dashes. It names the folder and the URL `/players/<id>/`. `admin` and `player` are taken, and so are the ids of the players that come with the server (`webamp`). Installing a package with an id already installed replaces that player. |
| `name`, `version` | Yes | Shown in the panel. |
| `description`, `author`, `homepage` | No | Shown in the panel, so administrators know what they install. |
| `license` | No | An SPDX id or expression (`MIT`, `AGPL-3.0-or-later AND MIT`). It decides whether it is open source: without an open source license (none, or `LicenseRef-…`) it is closed source, which makes the server's edition STANDARD and is neither installed nor run while the server's 100% open source mode is on (`closed_source_disabled`). |
| `minApiVersion` | No (1) | The oldest `serverInfo.apiVersion` the player works with. Servers with an older API refuse the package. |
| `entry` | No (`index.html`) | The page served for the player's routes. |
| `features` | No | What the player does that the server should know. `shared-links`: it opens public playlist links (`#/s/<token>`); the server makes those links point to the default player when it has this, otherwise to the first player that does. `jukebox-jam`: it is a Jukebox Jam client (`#/jam/<code>`: follow it, vote, add songs); Jam links open Ultimate Web Player when it is installed and has this, otherwise the server's own client at `/players/jam/` (not a player of the list: the id `jam` is taken). `jukebox-jam-host`: it can be the player a Jukebox Jam plays on ([jukebox-jam.md](jukebox-jam.md)). `availablePlayers` lists every player with its features. |
| `packs` | No | Files the player can use but does not carry, which an administrator may keep on the server (see [Packs](#packs)). At most 8. |

Limits: 250 MB compressed, 1 GB unpacked, 20,000 files. Paths that would leave the package folder are refused.

## Paths

The same build is served at `/` and at `/players/<id>/`. Arcanist sets the entry page's `<base href>` to wherever
it is served (replacing the one in the file, or adding one), so:

- refer to your files with **relative** URLs (`assets/app.js`, not `/assets/app.js`);
- call the APIs with absolute paths (`/graphql`, `/rest/v1/…`): they are on the same origin, wherever the player is.

Client-side routes fall back to the entry page. Files whose name contains a content hash (for example
`main-3F2A1B9C.js`) are sent as immutable; others are revalidated.

## Packs

A player may offer something too large for its package, or optional: extra 3D models, sound fonts, translations. It
declares it in its manifest:

```json
{
  "packs": [
    {
      "id": "hd-models",
      "name": "HD 3D models",
      "description": "Better models for the visualizer.",
      "url": "https://example.org/models/v1/models.json",
      "licenses": ["CC0-1.0", "CC-BY-4.0"]
    }
  ]
}
```

`url` is an index: a JSON object with a `files` (or `models`) array of `{ "file", "size", "sha256", "license" }`,
where each `file` is a path relative to the index (letters, digits, `-`, `_` and `.`; no segment starting with a dot).
Other properties are kept as they are. `licenses`, when present, keeps only the files whose `license` starts with one of
those identifiers (its first word, compared whole); the others are neither downloaded nor served. A pack is at most
5,000 files and 2 GB.

In **Extensions → Web players** an administrator chooses to keep it on the server (`storeFrontendPack`, or
`PUT /rest/v1/frontends/{id}/packs/{packId}`; `removeFrontendPack` / `DELETE` deletes the copy). The server downloads
it in the background, checks every file against its SHA-256 and only then offers it: the player finds it, relative to
its own address, at `_packs/<pack id>/<index file name>` and the files beside it, with the same shape as at the source
but only listing what is there. Until then, and when nobody asked for it, those addresses answer 404, and the player
gets the files from their source itself (which must then allow it with CORS). `_packs/` is the server's: a package's
own files there are never served. The copy survives updates of the player and goes when it is uninstalled. Like the
player's files, it is public: keep only what you may redistribute.

## Publishing it in the Marketplace

Administrators install web players from the **Marketplace** (Extensions → Marketplace → Web players) with one
click, as extensions. Its catalog is [github.com/linkfast/arcanist-extensions](https://github.com/linkfast/arcanist-extensions),
which lists web players in `players`: publish your player's `.zip` as a release of a public GitHub repository and
propose it with the **Add a web player** issue form; an automation checks the package (its `arcanist-frontend.json`)
and opens a pull request. Say how it is offered (open source, free, freemium or paid). Ultimate Web Player, LinkFast's
player, is listed there as well (free, official).

## Trust

A player runs on the same origin as the admin panel and the APIs: it acts with the session of whoever opens it. The
panel warns administrators of this and asks for their password again before installing. Never ask for or store
passwords in a player beyond the sign-in described in the client guide.
