param(
    [string]$ext = ".js",
    [switch]$OnlyAesthetics,
    [switch]$RemainingOnly,
    [string[]]$ExcludeDirs = @("lab", "outfit", "node_modules", ".git"),
    [string]$TracksFile = "js\aesthetics\lab\dj\tracks.js"
)

# Exact slug/ID matches from TRACKS (avoids broad parent folders like 'comfort' or 'vaporwave')
$script:ChosenMap = @{}
$script:UsedCount = 0
$script:RemainingCount = 0

function Load-ChosenTracks([string]$FilePath) {
    $map = @{}
    if (-not (Test-Path $FilePath)) { return $map }

    $raw = Get-Content $FilePath -Raw
    $entries = [regex]::Matches($raw, '\{\s*([\s\S]*?)\s*\}')

    foreach ($m in $entries) {
        $block = $m.Groups[1].Value
        $idMatch = [regex]::Match($block, "id\s*:\s*['""]([^'""]+)['""]")
        $titleMatch = [regex]::Match($block, "title\s*:\s*['""]([^'""]+)['""]")
        $locMatch = [regex]::Match($block, "locationLabel\s*:\s*['""]([^'""]+)['""]")

        $title = if ($titleMatch.Success) { $titleMatch.Groups[1].Value } else { "Track" }

        if ($idMatch.Success) {
            $idSlug = $idMatch.Groups[1].Value.ToLower().Trim()
            $map[$idSlug] = $title
            $map[($idSlug -replace "-", "")] = $title
        }

        if ($locMatch.Success) {
            # Use the specific sub-aesthetic after "/" if present (e.g., "Vaporwave / Mallsoft" -> "mallsoft")
            $parts = $locMatch.Groups[1].Value.ToLower() -split "\s*/\s*"
            $leaf = ($parts[-1].Trim() -replace "\s+", "-")
            $map[$leaf] = $title
            $map[($leaf -replace "-", "")] = $title
        }
    }

    # Manual alias for 'hypnoticdrift' -> 'hypnagogic-drift'
    if ($map.ContainsKey("hypnoticdrift") -and -not $map.ContainsKey("hypnagogic-drift")) {
        $map["hypnagogic-drift"] = $map["hypnoticdrift"]
    }

    return $map
}

function Test-IsAestheticPath([string]$FullPath) {
    $norm = ($FullPath -replace "/", "\").ToLower()
    if ($norm -match "\\js\\canvas(\\|$)") { return $false }
    return ($norm -match "\\js\\aesthetics(\\|$)")
}

function Get-MatchTitle([string]$NameNoExt) {
    $a = $NameNoExt.ToLower()
    $b = ($a -replace "-", "")
    if ($script:ChosenMap.ContainsKey($a)) { return $script:ChosenMap[$a] }
    if ($script:ChosenMap.ContainsKey($b)) { return $script:ChosenMap[$b] }
    return $null
}

function Show-Tree($Path = ".", $Indent = "") {
    $dirs = Get-ChildItem $Path -Directory -ErrorAction SilentlyContinue |
        Where-Object { $ExcludeDirs -notcontains $_.Name } |
        Where-Object {
            if (-not $OnlyAesthetics) { return $true }
            $normDir = ($_.FullName -replace "/", "\").ToLower()
            if ($normDir -match "\\js\\canvas(\\|$)") { return $false }

            $hasFiles = Get-ChildItem $_.FullName -Recurse -File -ErrorAction SilentlyContinue |
                Where-Object {
                    $_.Extension -eq $ext -and
                    (Test-IsAestheticPath $_.FullName) -and
                    (-not $RemainingOnly -or ($null -eq (Get-MatchTitle ([System.IO.Path]::GetFileNameWithoutExtension($_.Name)))))
                }
            return ($null -ne $hasFiles)
        } |
        Sort-Object Name

    $files = Get-ChildItem $Path -File -ErrorAction SilentlyContinue | Sort-Object Name
    if ($OnlyAesthetics) {
        $files = $files | Where-Object { Test-IsAestheticPath $_.FullName }
    }

    $matched = @()
    foreach ($f in ($files | Where-Object Extension -eq $ext)) {
        $base = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
        $title = Get-MatchTitle $base
        $isUsed = ($null -ne $title)

        if ($OnlyAesthetics) {
            if ($isUsed) { $script:UsedCount++ } else { $script:RemainingCount++ }
        }

        if ($RemainingOnly -and $isUsed) { continue }
        $matched += [PSCustomObject]@{ File = $f; Title = $title; IsUsed = $isUsed }
    }

    $hidden = @($files | Where-Object Extension -ne $ext)

    foreach ($item in $matched) {
        if ($OnlyAesthetics) {
            if ($item.IsUsed) {
                Write-Host "$Indent│   [USED: $($item.Title)] $($item.File.Name)" -ForegroundColor Green
            } else {
                Write-Host "$Indent│   [REMAINING] $($item.File.Name)" -ForegroundColor Yellow
            }
        } else {
            Write-Host "$Indent│   $($item.File.Name)"
        }
    }

    if ($hidden.Count -gt 0 -and -not $OnlyAesthetics) {
        $counts = $hidden | Group-Object { $_.Extension.TrimStart('.').ToUpper() } | ForEach-Object { "$($_.Count) $($_.Name)" }
        Write-Host "$Indent│   [... $($counts -join ', ') hidden]" -ForegroundColor DarkGray
    }

    if ($dirs.Count -gt 0 -and ($matched.Count -gt 0 -or ($hidden.Count -gt 0 -and -not $OnlyAesthetics))) {
        Write-Host "$Indent│"
    }

    for ($i = 0; $i -lt $dirs.Count; $i++) {
        $isLast = ($i -eq $dirs.Count - 1)
        $branch = if ($isLast) { "└───" } else { "├───" }
        $nextIndent = if ($isLast) { "$Indent    " } else { "$Indent│   " }

        $folderTitle = Get-MatchTitle $dirs[$i].Name
        $folderTag = if ($OnlyAesthetics -and -not $RemainingOnly -and $null -ne $folderTitle) {
            " [USED FOLDER: $folderTitle]"
        } else { "" }

        Write-Host "$Indent$branch$($dirs[$i].Name)$folderTag" -ForegroundColor $(if ($folderTag) { "Green" } else { "White" })
        Show-Tree $dirs[$i].FullName $nextIndent
    }
}

$script:ChosenMap = Load-ChosenTracks $TracksFile

$label = if ($RemainingOnly) {
    "=== REMAINING AESTHETIC $($ext.ToUpper()) FILES ONLY ==="
} elseif ($OnlyAesthetics) {
    "=== USED + REMAINING AESTHETIC $($ext.ToUpper()) FILES ==="
} else {
    "=== $($ext.ToUpper()) FILES ONLY ==="
}

Write-Host "`n$label" -ForegroundColor Cyan
Write-Host (Resolve-Path ".").Path
Show-Tree

if ($OnlyAesthetics) {
    Write-Host "`nSummary: $($script:UsedCount) USED | $($script:RemainingCount) REMAINING" -ForegroundColor Cyan
}