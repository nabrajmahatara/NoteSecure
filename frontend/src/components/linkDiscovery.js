const urlPattern = /https?:\/\/[^\s<>"']+/gi;
const findUrls = value => [...new Set((value.match(urlPattern) || []).map(url => url.replace(/[.,!?;:]+$/, '')))];

export function installLinkDiscovery(textareaLabel) {
  const textarea = document.querySelector(`textarea[aria-label="${textareaLabel}"]`);
  if (!textarea) return () => {};
  const host = textarea.closest('.ssavr-page');
  const tools = host?.querySelector('.ssavr-tools');
  if (!host || !tools) return () => {};
  let open = false;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'ssavr-url-toggle'; button.innerHTML = '<span aria-hidden="true">↗</span> URLs';
  const panel = document.createElement('section');
  panel.className = 'ssavr-url-panel'; panel.hidden = true;
  const render = () => {
    const urls = findUrls(textarea.value);
    button.hidden = urls.length === 0;
    if (!urls.length) { open = false; panel.hidden = true; panel.replaceChildren(); return; }
    if (!open) { panel.hidden = true; return; }
    panel.hidden = false;
    panel.replaceChildren();
    const heading = document.createElement('div'); heading.className = 'ssavr-url-heading';
    const copy = document.createElement('div'); copy.innerHTML = `<strong>Found links</strong><small>${urls.length} link${urls.length === 1 ? '' : 's'} in this text</small>`;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'ssavr-url-close'; close.textContent = '×'; close.setAttribute('aria-label', 'Hide links'); close.onclick = () => { open = false; render(); };
    heading.append(copy, close); panel.append(heading);
    urls.forEach(url => { const row = document.createElement('div'); row.className = 'ssavr-url-row'; const link = document.createElement('a'); link.href = url; link.target = '_blank'; link.rel = 'noreferrer noopener'; link.textContent = url; const copyButton = document.createElement('button'); copyButton.type = 'button'; copyButton.textContent = 'Copy'; copyButton.onclick = () => navigator.clipboard?.writeText(url); row.append(link, copyButton); panel.append(row); });
  };
  const ensureButton = () => { if (!button.isConnected) tools.insertBefore(button, tools.children[1] || null); };
  button.onclick = () => { open = !open; render(); };
  textarea.before(panel); ensureButton();
  const input = () => { if (findUrls(textarea.value).length) open = true; render(); };
  textarea.addEventListener('input', input);
  const observer = new MutationObserver(ensureButton); observer.observe(tools, { childList: true });
  return () => { textarea.removeEventListener('input', input); observer.disconnect(); button.remove(); panel.remove(); };
}
