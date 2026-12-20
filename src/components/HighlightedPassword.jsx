export default function HighlightedPassword({ value, className = '' }) {
  if (!value) return null;

  return (
    <span className={`font-mono-code break-all ${className}`}>
      {value.split('').map((ch, idx) => {
        let charClass = 'char-letter';
        if (/[0-9]/.test(ch)) {
          charClass = 'char-number';
        } else if (/[^A-Za-z0-9\s]/.test(ch)) {
          charClass = 'char-symbol';
        }
        return (
          <span key={`${idx}-${ch}`} className={charClass}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}
