$path = Join-Path $PSScriptRoot "src-tauri\Cargo.toml"

$lines = @(
  '[package]'
  'name = "churrin_timer"'
  'version = "2.0.0"'
  'description = "Churrin Timer - Temporizador de apagado"'
  'authors = ["CoipoNorte"]'
  'edition = "2021"'
  ''
  '[lib]'
  'name = "churrin_timer_lib"'
  'crate-type = ["staticlib", "cdylib", "rlib"]'
  ''
  '[build-dependencies]'
  'tauri-build = { version = "2", features = [] }'
  ''
  '[dependencies]'
  'tauri = { version = "2", features = ["tray-icon"] }'
  'tauri-plugin-dialog = "2"'
  'serde = { version = "1", features = ["derive"] }'
  'serde_json = "1"'
)

$content = [string]::Join("`n", $lines) + "`n"
$encoding = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($path, $content, $encoding)
Write-Host "Cargo.toml creado correctamente."