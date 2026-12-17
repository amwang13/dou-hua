# Dou Hua for Windows: starts the app's local server (only on this PC, 127.0.0.1) if it is not running yet,
# then opens the app in its own window. Your data stays in %APPDATA%\Science Desk.
$ErrorActionPreference = 'Continue'
$App  = Split-Path -Parent $MyInvocation.MyCommand.Path          # ...\Dou Hua\app
$Srv  = Join-Path $App 'server'
$Port = 8517
$Url  = "http://127.0.0.1:$Port/"
$Data = Join-Path $env:APPDATA 'Science Desk'
$WS   = Join-Path $Data 'workspace'
$Log  = Join-Path $Data 'server.log'
New-Item -ItemType Directory -Force -Path $WS | Out-Null
Add-Type -AssemblyName PresentationFramework
function Say([string]$text, [string]$buttons = 'OK', [string]$icon = 'Information') {
  return [System.Windows.MessageBox]::Show($text, 'Dou Hua', $buttons, $icon)
}

# Files unpacked from a downloaded zip are marked "from the internet"; clear that once so Windows stops asking.
Get-ChildItem -LiteralPath (Split-Path -Parent $App) -Recurse -File -ErrorAction SilentlyContinue | Unblock-File -ErrorAction SilentlyContinue

# ---------------------------------------------------------------- Python 3.9 or newer
function Find-Python {
  $c = @()
  try { $p = & py -3 -c "import sys; print(sys.executable)" 2>$null; if ($p) { $c += "$p".Trim() } } catch {}
  foreach ($n in 'python.exe', 'python3.exe') {
    $g = Get-Command $n -ErrorAction SilentlyContinue
    if ($g -and $g.Source -notlike '*\WindowsApps\*') { $c += $g.Source }     # skip the Microsoft Store stub
  }
  $c += @(Get-ChildItem -Path "$env:LOCALAPPDATA\Programs\Python\Python3*\python.exe", "$env:ProgramFiles\Python3*\python.exe",
          "$env:USERPROFILE\miniconda3\python.exe", "$env:USERPROFILE\anaconda3\python.exe", "$env:USERPROFILE\miniforge3\python.exe",
          "$env:LOCALAPPDATA\miniconda3\python.exe", "$env:ProgramData\miniconda3\python.exe", "$env:ProgramData\anaconda3\python.exe" -ErrorAction SilentlyContinue |
          Sort-Object FullName -Descending | ForEach-Object { $_.FullName })
  foreach ($p in $c) {
    if ($p -and (Test-Path -LiteralPath $p)) {
      $ok = & $p -c "import sys; print(sys.version_info >= (3, 9))" 2>$null
      if ("$ok".Trim() -eq 'True') { return $p }
    }
  }
  return $null
}

$Py = Find-Python
if (-not $Py) {
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if ($winget) {
    $a = Say ("Dou Hua needs Python 3 (free), and it isn't on this PC yet.`n`n" +
              "Install it now? A window opens and installs Python for your Windows account only; you may be asked to accept its license.") 'YesNo' 'Question'
    if ($a -eq 'Yes') {
      Start-Process -FilePath $winget.Source -ArgumentList 'install', '-e', '--id', 'Python.Python.3.12', '--scope', 'user' -Wait
      $env:Path = [Environment]::GetEnvironmentVariable('Path', 'User') + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine')
      $Py = Find-Python
    }
  }
  if (-not $Py) {
    Say ("Dou Hua needs Python 3.9 or newer.`n`nInstall it from python.org (the page opens now), then open Dou Hua again.") | Out-Null
    Start-Process 'https://www.python.org/downloads/windows/'
    exit 1
  }
}

# ---------------------------------------------------------------- the server
function Get-Json([string]$path) {
  try { return Invoke-RestMethod -Uri ("http://127.0.0.1:$Port" + $path) -TimeoutSec 3 -UseBasicParsing } catch { return $null }
}
$want = (Get-Content -LiteralPath (Join-Path $Srv 'VERSION') -ErrorAction SilentlyContinue | Select-Object -First 1)
$have = Get-Json '/api/version'
if ($have -and $want -and $have.version -ne $want -and $have.version -ne 'dev') {
  # an older version's server is still running in the background: replace it, unless it is in the middle of an analysis
  $running = Get-Json '/api/running'
  if (-not $running -or @($running).Count -eq 0) {
    foreach ($c in @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)) {
      $pr = Get-CimInstance Win32_Process -Filter "ProcessId = $($c.OwningProcess)" -ErrorAction SilentlyContinue
      if ($pr -and $pr.CommandLine -like '*server.py*') { Stop-Process -Id $c.OwningProcess -Force -ErrorAction SilentlyContinue }
    }
    Start-Sleep -Milliseconds 800
    $have = $null
  }
}
if (-not $have) {
  $env:PYTHONUTF8 = '1'               # read and write every file as UTF-8 (Chinese and other text)
  $env:PYTHONIOENCODING = 'utf-8'
  $env:CSV_HOME = $WS
  $env:CSV_PORT = "$Port"
  Start-Process -FilePath $Py -ArgumentList ('"' + (Join-Path $Srv 'server.py') + '"') -WorkingDirectory $Data -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $Data 'server.out.log') -RedirectStandardError $Log | Out-Null
  $up = $false
  for ($i = 0; $i -lt 150; $i++) { Start-Sleep -Milliseconds 200; if (Get-Json '/api/version') { $up = $true; break } }
  if (-not $up) {
    $tail = (Get-Content -LiteralPath $Log -Tail 15 -ErrorAction SilentlyContinue) -join "`n"
    Say ("Dou Hua could not start.`n`nWhat it reported:`n$tail`n`nThe full log is in $Log") 'OK' 'Error' | Out-Null
    exit 1
  }
}

# ---------------------------------------------------------------- shortcuts (Desktop and Start menu), made once
try {
  $sh = New-Object -ComObject WScript.Shell
  foreach ($dir in @([Environment]::GetFolderPath('Desktop'), (Join-Path ([Environment]::GetFolderPath('StartMenu')) 'Programs'))) {
    $lnk = Join-Path $dir 'Dou Hua.lnk'
    $s = $sh.CreateShortcut($lnk)
    $lnkArgs = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + (Join-Path $App 'launch.ps1') + '"'
    if ($s.Arguments -ne $lnkArgs) {
      $s.TargetPath = (Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe')
      $s.Arguments = $lnkArgs
      $s.WorkingDirectory = $App
      $s.IconLocation = (Join-Path $App 'DouHua.ico') + ',0'
      $s.Description = 'Dou Hua'
      $s.WindowStyle = 7
      $s.Save()
    }
  }
} catch {}

# ---------------------------------------------------------------- the window: Edge (or Chrome) in app mode, no browser bars
$prof = Join-Path $env:LOCALAPPDATA 'Science Desk\window'
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
          "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
          "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") |
        Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
if ($edge) {
  Start-Process -FilePath $edge -ArgumentList "--app=$Url", ('--user-data-dir="' + $prof + '"'), '--no-first-run', '--no-default-browser-check', '--window-size=1440,900'
} else {
  Start-Process $Url
}
