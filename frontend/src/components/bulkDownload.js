export function installBulkDownload({ rootSelector, download, onError }) {
  const root = document.querySelector(rootSelector);
  if (!root) return () => {};
  const attach = () => {
    const title = root.querySelector('.ssavr-download-modal h2');
    if (!title || title.parentElement.querySelector('.bulk-download-all')) return;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'bulk-download-all'; button.textContent = 'Download all (.zip)';
    button.onclick = async () => { button.disabled = true; button.textContent = 'Preparing ZIP…'; try { await download(); } catch (error) { onError?.(error); } finally { button.disabled = false; button.textContent = 'Download all (.zip)'; } };
    title.after(button);
  };
  attach(); const observer = new MutationObserver(attach); observer.observe(root,{childList:true,subtree:true}); return () => observer.disconnect();
}
