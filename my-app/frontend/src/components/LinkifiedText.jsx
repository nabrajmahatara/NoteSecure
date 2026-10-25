const urlPattern = /(https?:\/\/[^\s<]+)/g;

function cleanUrl(value) {
  return value.replace(/[),.!?;:]+$/, '');
}

export default function LinkifiedText({ text }) {
  return <div className="link-preview" aria-label="Clickable links in this note">
    {(text || '').split('\n').map((line, lineIndex) => <div key={lineIndex} className="link-line">{line.split(urlPattern).map((part, index) => {
      if (!/^https?:\/\//.test(part)) return <span key={index}>{part}</span>;
      const href = cleanUrl(part);
      const trailing = part.slice(href.length);
      return <span key={index}><a href={href} target="_blank" rel="noopener noreferrer">{href}</a>{trailing}</span>;
    })}</div>)}
  </div>;
}
