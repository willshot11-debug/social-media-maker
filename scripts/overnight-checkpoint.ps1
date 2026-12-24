<#
.SYNOPSIS
  Safe overnight checkpoint & batch-render runner for Social Media Maker.

.DESCRIPTION
  1. Verifies git repo & creates/switches to a dated overnight branch (never pushes or touches main).
  2. Finds VideoSpec JSON files with "status": "ready_to_render" that do not yet have a rendered MP4.
  3. Renders up to -MaxRenders videos via Remotion + TTS + QA gate.
  4. Refreshes queue/queue-data.js and prints a morning summary.
  5. Writes a timestamped morning report to queue/morning-report.md.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\overnight-checkpoint.ps1 -MaxRenders 3
#>
param(
  [int]$MaxRenders = 3,
  [switch]$DryRun,
  [switch]$NoBranchSwitch
)

$ErrorActionPreference = "Stop"
$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $Root

$Stamp = Get-Date -Format "yyyy-MM-dd"
$Now = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$BranchName = "overnight/$Stamp"
$RenderDir = Join-Path $Root "data\renders"
$ReportPath = Join-Path $Root "queue\morning-report.md"

New-Item -ItemType Directory -Force -Path $RenderDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $Root "queue") | Out-Null

# 1. Branch safety
$CurrentBranch = (git rev-parse --abbrev-ref HEAD).Trim()
if (-not $NoBranchSwitch -and -not $DryRun -and $CurrentBranch -ne $BranchName) {
  $Dirty = git status --porcelain
  if ($Dirty) {
    Write-Host "Working tree has uncommitted changes on '$CurrentBranch'. Staying on current branch to avoid mixing work." -ForegroundColor Yellow
  } else {
    $Exists = git branch --list $BranchName
    if ($Exists) {
      git checkout $BranchName | Out-Null
    } else {
      git checkout -b $BranchName | Out-Null
    }
    $CurrentBranch = (git rev-parse --abbrev-ref HEAD).Trim()
    Write-Host "Switched to overnight branch: $CurrentBranch" -ForegroundColor Cyan
  }
}

# 2. Discover unrendered specs marked ready_to_render
$SpecFiles = @()
foreach ($dir in @("samples", "specs")) {
  $fullDir = Join-Path $Root $dir
  if (Test-Path $fullDir) {
    $SpecFiles += Get-ChildItem -Path $fullDir -Filter "spec_*.json" -File
  }
}

$Queue = @()
foreach ($file in $SpecFiles) {
  try {
    $json = Get-Content $file.FullName -Raw | ConvertFrom-Json
    if ($json.status -eq "ready_to_render" -and $json.id) {
      $mp4 = Join-Path $RenderDir "$($json.id).mp4"
      if (-not (Test-Path $mp4)) {
        $Queue += [PSCustomObject]@{ Id = $json.id; Title = $json.title; Template = $json.template; Path = $file.FullName }
      }
    }
  } catch {
    Write-Warning "Skipping unreadable spec: $($file.Name)"
  }
}

$ToRender = $Queue | Select-Object -First $MaxRenders
$Rendered = @()
$Failed = @()

Write-Host "=== Social Media Maker Overnight Runner ($Now) ===" -ForegroundColor Cyan
Write-Host "Branch: $CurrentBranch | Found unrendered ready specs: $($Queue.Count) | Cap: $MaxRenders"

foreach ($item in $ToRender) {
  if ($DryRun) {
    Write-Host "[DRY RUN] Would render $($item.Id) ($($item.Template)) -> $($item.Title)"
    continue
  }

  Write-Host "Rendering $($item.Id) ($($item.Template))..." -ForegroundColor Green
  try {
    py db/state.py upsert spec $item.Path | Out-Host
    node video-engine/scripts/render.mjs $item.Path | Out-Host
    if ($LASTEXITCODE -ne 0) {
      throw "render.mjs exited with code $LASTEXITCODE"
    }
    $Rendered += "$($item.Id) — $($item.Title) ($($item.Template))"
  } catch {
    $Failed += "$($item.Id): $($_.Exception.Message)"
    Write-Warning "Failed $($item.Id): $($_.Exception.Message)"
  }
}

if (-not $DryRun) {
  py db/state.py export-queue | Out-Host
}

# 3. Write morning briefing
$Report = @(
  "# Morning Overnight Report ($Stamp)"
  ""
  "- **Timestamp:** $Now"
  "- **Git Branch:** ``$CurrentBranch``"
  "- **Mode:** $(if ($DryRun) { 'DRY RUN' } else { 'LIVE' })"
  "- **Pending unrendered specs found:** $($Queue.Count) (cap: $MaxRenders)"
  ""
  "## Rendered This Run ($($Rendered.Count))"
  $(if ($Rendered.Count) { ($Rendered | ForEach-Object { "- [x] $_" }) -join "`n" } else { "- None" })
  ""
  "## Failed ($($Failed.Count))"
  $(if ($Failed.Count) { ($Failed | ForEach-Object { "- [ ] $_" }) -join "`n" } else { "- None" })
  ""
  "## Next Actions (Morning Review)"
  "- Open ``queue/review.html`` in your browser to watch new videos and review any draft-only outreach."
  "- Review code changes: ``git diff main...$CurrentBranch``"
  "- Merge if happy: ``git checkout main; git merge $CurrentBranch``"
  "- Discard if needed: ``git checkout main; git branch -D $CurrentBranch``"
  ""
  "> All videos remain ``approval_status=pending`` and all outreach remains ``send_status=draft_only``."
) -join "`n"

if (-not $DryRun) {
  Set-Content -Path $ReportPath -Value $Report -Encoding UTF8
  Write-Host "Morning report written -> $ReportPath" -ForegroundColor Cyan
} else {
  Write-Host "`n--- DRY RUN REPORT PREVIEW ---"
  Write-Host $Report
}
