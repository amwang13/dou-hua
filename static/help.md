# Dou Hua

Dou Hua is a Mac app for your research work with Claude. It opens the Claude Science records already on this Mac (sessions, figures, files, memory, cluster jobs) and lets you carry on with them, or start new work, using Claude Code. It is not an Anthropic product, and it doesn't need the Claude Science app to run.

## Your records
- **Claude Science records** are read in place from `~/.claude-science` and are never changed. Pin, rename, move, archive or delete in Dou Hua are kept in this app only.
- **New work** (sessions started here, replies, files Claude Code makes, cluster results, new memories) is saved in this app's own folder. Customize → Storage shows where.
- A session continued in both apps shows each reply in time order, with a line that says which app it came from.

## Asking
- Type in the box at the bottom of any session, or press **New** to start a session. Press Return to send.
- `@` picks a file, `#` picks another session, `/` picks a skill. ⌘K searches everything.
- **Auto** lets Claude run code and commands without asking each time. With it off, Claude can only read and write files.
- The model button sets the model and the reasoning effort. Effort is one setting for all sessions.
- When a session is waiting on you (a command to allow, a question, a usage limit), the card above the box answers it here.

## Compute
- **This Mac**: Claude runs code in your conda environments (yours and the ones Claude Science set up).
- **Clusters**: Customize → Compute connects an SSH cluster such as UCLA Hoffman2. You type your password once, in Terminal; after that a key is used.
- Heavy work is always sent as a **Slurm job to a compute node**. Running programs on a cluster login node is blocked: only light commands (ls, squeue, sbatch and the like) are allowed there.
- Results are copied back to this Mac and show up in the session.

## Files
- **Files** lists everything your sessions made, newest first. Click one to open it on the right; the arrows step through its versions.
- ⋯ on a file shows where it came from (the code that made it), downloads it, or removes it from this app.
- Open tabs follow a file to its newest version, unless you stepped back to an older one.

## Memory
- Claude remembers what matters across sessions: results, where data lives, settings that worked, your preferences.
- Memories from Claude Science and new ones made here are kept together. Opening a session loads what's about you, that session and its project.
- Customize → Memory lists them; you can edit or remove the ones made here.

## Skills and specialists
- Customize → Skills turns skills on or off, and adds new ones (write one, upload a SKILL.md or .zip, or import from GitHub).
- Specialists are saved instructions for a kind of work. Make one from the Auto menu → Specialist → Create new…, then pick it for a session.

## Moving to a new Mac
Copy `~/.claude-science` (if you have it), this app, and its folder (Customize → Storage) to the same places on the new Mac, or use Migration Assistant. Then install Claude Code, sign in, and connect your cluster again.

## Updating
New versions come as a zip, `Dou Hua vX.Y.Z.zip`, from whoever gave you the app. Save it in Downloads, Desktop or Documents: Settings → General → **Check for updates** finds it there. To update, quit Dou Hua, open the zip, and drag the new app over the old one. Your records, memory and settings live in the app's folder (Customize → Storage) and stay as they are.

If the new app won't open, right-click it and choose **Open** once (macOS asks this for apps that don't come from the App Store).

## If something looks wrong
- Customize → Storage → **Run check** tests that every file, figure and link in your records opens, and says why if one doesn't.
- The log file is `server.log` in the app's folder. Send it, with a screenshot, to whoever gave you the app.
