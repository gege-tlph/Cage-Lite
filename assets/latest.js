// Points the download links at the newest installer. Without a reply from GitHub they keep opening the release page.
fetch('https://api.github.com/repos/gege-tlph/Claude-Cage/releases/latest').then(r => r.ok ? r.json() : null).then(rel => {
  if (!rel) return
  for (const link of document.querySelectorAll('[data-asset]')) {
    const asset = rel.assets.find(a => a.name.endsWith(link.dataset.asset))
    if (!asset || !asset.browser_download_url.startsWith('https://github.com/gege-tlph/Claude-Cage/releases/download/')) continue
    link.href = asset.browser_download_url
    const size = document.querySelector(`[data-size="${link.dataset.asset}"]`)
    if (size) size.textContent = `· ${rel.tag_name} · ${Math.round(asset.size / 1e6)} MB`
  }
}).catch(() => {})
