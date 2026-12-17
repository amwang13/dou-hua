Dou Hua for Windows
========================

Open it
-------
1. Unzip this file (right-click > Extract All). Put the "Dou Hua" folder somewhere that stays,
   for example in Documents.
2. Open the folder and double-click "Dou Hua.cmd".
   If Windows shows "Windows protected your PC", click "More info" > "Run anyway" (only the first time).
3. The first time it may offer to install Python 3 (free). Say Yes, or install it from python.org.
4. Dou Hua opens in its own window. A "Dou Hua" shortcut is added to the Desktop and the
   Start menu; use that from then on.

You also need
-------------
- Claude Code, signed in with your own Claude account. If it is missing, the app shows a button that
  installs it (in PowerShell:  irm https://claude.ai/install.ps1 | iex ). Claude Code on Windows also
  needs Git for Windows (https://git-scm.com/downloads/win).
- Microsoft Edge (built into Windows) or Google Chrome, which draws the app window.

Your data
---------
- Your conversations, outputs and memories made in this app: %APPDATA%\Science Desk\workspace
- Claude Science records (if this PC had Claude Science): read from %USERPROFILE%\.claude-science,
  never changed.
- Keys you add in Settings > Credentials are kept in Windows Credential Manager, not in files.

Cluster (Hoffman2 or another Slurm cluster)
-------------------------------------------
Settings > Compute > Connect. A PowerShell window opens; type your cluster password there once
(and approve 2-factor). After that the app logs in with an SSH key. Computation always runs as Slurm
jobs on compute nodes, never on the login node.

Updating
--------
Close the Dou Hua window, unzip the new version, and put its "Dou Hua" folder in place of the
old one. Your work stays (it is kept in %APPDATA%, not in this folder).
If Windows says a file is in use, restart the PC first.

If something goes wrong
-----------------------
The log is in %APPDATA%\Science Desk\server.log
