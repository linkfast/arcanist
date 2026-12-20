# Database recovery

A power cut, a forced stop or a failing disk can leave the SQLite database damaged. Arcanist looks for that and
repairs what it can. It only covers SQLite: with PostgreSQL use PostgreSQL's own tools.

## What happens by itself

While the server runs it keeps `runtime.json` in its data folder; it deletes it when it stops normally. If the next
start finds that file and its process is not running, the last stop was **not clean**. Then, before opening the
database, the server:

1. runs SQLite's quick check and looks for values it cannot read (empty dates, malformed ids);
2. if there is a problem, **copies the database aside** to `<data>/recovery/<date-time>/` (never deleted);
3. repairs it, in the lightest way that works:
   - `values`: only some cells are unreadable; they are fixed in place (nothing is lost);
   - `reindex`: the file is readable; indexes and the search index are rebuilt (nothing is lost);
   - `salvage`: the data pages are damaged; a new database is made with every row that can be read, and rows that
     depend on lost ones are left out. Scanning the libraries brings the music back; ratings, playlists and plays
     that were in lost rows are not recovered.
4. leaves `<data>/recovery/last.json` and a `report.json` next to the copy.

Administrators see a notice in the panel until they dismiss it, and **Storage → Check and repair** shows the same.
A start that fails with a SQLite "malformed" error repairs and retries once too.

`Arcanist:Recovery:AutoRepair=false` only reports, without changing anything.

## From the panel

**Storage → Check and repair** (administrators):

- *Check the database* reads all of it and changes nothing.
- *Repair* (needs a recent sign-in) restarts the server; the next start does the repair above.

API: `databaseRecovery`, `checkDatabase`, `requestDatabaseRepair`, `acknowledgeDatabaseRecovery` (and the
`/rest/v1/database/recovery` routes).

## From the command line (the server does not start, or it is stopped)

```sh
arcanist --recover-database --check      # looks only; exit 1 if it found problems
arcanist --recover-database              # repairs; the original is copied to <data>/recovery first
arcanist --recover-database --data-dir /path/to/data
```

Exit codes: `0` fine or repaired, `1` failed (or problems found with `--check`), `2` the server is running (stop it
first). Run it as the user that owns the data and, if you ran it as another one, give the files back to that user.

On Synology (as root; the package runs as `sc-arcanist`):

```sh
synopkg stop arcanist
DOTNET_ROOT=/var/packages/dotnet10-runtime/target/share/dotnet
ARCANIST_HOME=/var/packages/arcanist/target/share/arcanist
ARCANIST_DATA_DIR=/var/packages/arcanist/var DOTNET_ROOT=$DOTNET_ROOT \
  $DOTNET_ROOT/dotnet "$ARCANIST_HOME/arcanist.dll" --recover-database
chown -R sc-arcanist:synocommunity /var/packages/arcanist/var
synopkg start arcanist
```

## Limits

- If the pages that hold the database's own **schema** are damaged, SQLite cannot even attach the file and
  `salvage` fails (the report says so, and the original is untouched). Use the `sqlite3` shell's `.recover` and put
  the result in place.
- Nothing is repaired while the server runs: a repair needs it stopped, so asking for it restarts it.
- Without a supervisor (tray, service, systemd, Docker `--restart`) a restart only stops the server.
