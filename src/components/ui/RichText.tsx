/**
 * Plain text to semantic HTML: blank lines split paragraphs, "• " lines become a bullet list
 * and "1. " lines a numbered list.
 */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const blocks: { type: 'p' | 'ul' | 'ol'; lines: string[] }[] = [];
  for (const chunk of text.split('\n\n')) {
    let open: (typeof blocks)[number] | null = null;
    for (const line of chunk.split('\n')) {
      const type = line.startsWith('• ') ? 'ul' : /^\d+\. /.test(line) ? 'ol' : 'p';
      if (!open || open.type !== type) {
        open = { type, lines: [] };
        blocks.push(open);
      }
      open.lines.push(type === 'p' ? line : line.replace(/^(•|\d+\.) /, ''));
    }
  }
  return (
    <div className={`space-y-4 text-lg leading-relaxed ${className}`}>
      {blocks.map(({ type: Tag, lines }, i) =>
        Tag === 'p' ? (
          <p key={i}>{lines.join(' ')}</p>
        ) : (
          <Tag key={i} className={`space-y-1.5 ps-6 marker:text-[#d97e00] ${Tag === 'ul' ? 'list-disc' : 'list-decimal'}`}>
            {lines.map((l, j) => (
              <li key={j}>{l}</li>
            ))}
          </Tag>
        ),
      )}
    </div>
  );
}
