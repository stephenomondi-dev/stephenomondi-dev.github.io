param(
  [switch]$WhatIf
)

$ErrorActionPreference = "Stop"
$siteRoot = Split-Path -Parent $PSScriptRoot
$configPath = Join-Path $siteRoot "site-url.txt"
$homePath = Join-Path $siteRoot "index.html"

if (-not (Test-Path -LiteralPath $configPath)) {
  throw "Missing site-url.txt. Put the canonical HTTPS origin on its first line."
}

$newOriginText = (Get-Content -LiteralPath $configPath -Raw).Trim().TrimEnd("/")
$newUri = $null
if (-not [Uri]::TryCreate($newOriginText, [UriKind]::Absolute, [ref]$newUri) -or
    $newUri.Scheme -ne "https" -or $newUri.AbsolutePath -ne "/" -or
    $newUri.Query -or $newUri.Fragment) {
  throw "site-url.txt must contain only an HTTPS origin, for example https://example.com"
}
$newOrigin = $newUri.GetLeftPart([UriPartial]::Authority).TrimEnd("/")

$homeHtml = [System.IO.File]::ReadAllText($homePath)
if ($homeHtml -notmatch '<link\s+rel=["'']canonical["'']\s+href=["''](?<origin>https://[^/"''\s]+)') {
  throw "Could not find the homepage canonical URL in index.html. No files were changed."
}
$currentOrigin = $Matches.origin.TrimEnd("/")

if ($currentOrigin -eq $newOrigin) {
  Write-Output "Canonical site URL is already $newOrigin. No files need updating."
  exit 0
}

$extensions = @(".html", ".xml", ".txt", ".json", ".js", ".php", ".css", ".toml", ".md")
$scanDirectories = @("assets", "api", "worker") | ForEach-Object { Join-Path $siteRoot $_ } | Where-Object { Test-Path -LiteralPath $_ }
$files = @(
  Get-ChildItem -LiteralPath $siteRoot -File | Where-Object { $extensions -contains $_.Extension.ToLowerInvariant() }
  foreach ($directory in $scanDirectories) {
    Get-ChildItem -LiteralPath $directory -File -Recurse | Where-Object { $extensions -contains $_.Extension.ToLowerInvariant() }
  }
) | Sort-Object -Property FullName -Unique

$changed = [System.Collections.Generic.List[string]]::new()
foreach ($file in $files) {
  $text = [System.IO.File]::ReadAllText($file.FullName)
  if ($text.Contains($currentOrigin)) {
    if ($WhatIf) {
      Write-Output "Would update: $($file.FullName.Substring($siteRoot.Length + 1))"
    } else {
      $updated = $text.Replace($currentOrigin, $newOrigin)
      $utf8 = [System.Text.UTF8Encoding]::new($false)
      [System.IO.File]::WriteAllText($file.FullName, $updated, $utf8)
      $changed.Add($file.FullName.Substring($siteRoot.Length + 1))
    }
  }
}

if ($WhatIf) {
  Write-Output "Preview only. No files were changed."
} else {
  Write-Output "Updated site origin from $currentOrigin to $newOrigin in $($changed.Count) files:"
  $changed | ForEach-Object { Write-Output " - $_" }
  Write-Output "If the domain changed, redeploy worker/ after reviewing its CORS origin, then handle redirects and Search Console migration separately."
}
