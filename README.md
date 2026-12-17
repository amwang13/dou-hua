# Dou Hua

A local desktop app (macOS and Windows) for browsing Claude Science records on your own computer
and continuing the analysis with Claude Code. Compute on Hoffman2 goes through Slurm only.

- Reads `~/.claude-science` read-only; its own data lives in a separate workspace.
- The server binds to 127.0.0.1 only.
- Chinese user notes: `README-share.md`; release notes: `CHANGELOG.md`; version: `VERSION`.

## Run from source

```sh
python3 server.py        # then open http://127.0.0.1:8517
```

## Build

```sh
cd macapp && zsh build.sh       # ~/Documents/Dou Hua.app + dist/Dou Hua vX.Y.Z.zip
cd winapp && zsh build_win.sh   # dist/Dou Hua vX.Y.Z Windows.zip
PY=python3 zsh tools/make_icns.sh   # rebuild the icon and Dock animation frames
```
