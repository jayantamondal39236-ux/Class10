import React from 'react';

interface MarkdownMessageProps {
  content: string;
}

function extractBraceGroup(src: string, startIdx: number): { content: string; endIdx: number } {
  if (src[startIdx] !== '{') {
    return { content: src[startIdx] || '', endIdx: startIdx + 1 };
  }
  let depth = 0;
  for (let i = startIdx; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: src.slice(startIdx + 1, i), endIdx: i + 1 };
      }
    }
  }
  return { content: src.slice(startIdx + 1), endIdx: src.length };
}

function cleanMathSymbols(raw: string): string {
  return raw
    .replace(/\\left\s*/g, '')
    .replace(/\\right\s*/g, '')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\neq/g, '≠')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\approx/g, '≈')
    .replace(/\\Rightarrow/g, '⇒')
    .replace(/\\rightarrow|\\to\b/g, '→')
    .replace(/\\theta/g, 'θ')
    .replace(/\\pi/g, 'π')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\infty/g, '∞')
    .replace(/\\degree|\^\\circ/g, '°')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^}]*)\}/g, '$1')
    .replace(/\\mathbf\{([^}]*)\}/g, '$1');
}

function renderMathNodes(expr: string, keyPrefix = 'm'): React.ReactNode[] {
  const cleaned = cleanMathSymbols(expr.trim());
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let buffer = '';

  const flushBuffer = () => {
    if (buffer) {
      nodes.push(<React.Fragment key={`${keyPrefix}-t-${i}`}>{buffer}</React.Fragment>);
      buffer = '';
    }
  };

  while (i < cleaned.length) {
    if (cleaned.startsWith('\\frac', i)) {
      flushBuffer();
      let cursor = i + 5;
      while (cleaned[cursor] === ' ') cursor++;
      const num = extractBraceGroup(cleaned, cursor);
      cursor = num.endIdx;
      while (cleaned[cursor] === ' ') cursor++;
      const den = extractBraceGroup(cleaned, cursor);
      i = den.endIdx;
      nodes.push(
        <span
          key={`${keyPrefix}-frac-${i}`}
          className="inline-flex flex-col items-center align-middle mx-1 px-0.5 leading-none text-[0.92em]"
        >
          <span className="border-b border-current px-1 pb-0.5">
            {renderMathNodes(num.content, `${keyPrefix}-n-${i}`)}
          </span>
          <span className="px-1 pt-0.5">
            {renderMathNodes(den.content, `${keyPrefix}-d-${i}`)}
          </span>
        </span>
      );
      continue;
    }

    if (cleaned.startsWith('\\sqrt', i)) {
      flushBuffer();
      let cursor = i + 5;
      while (cleaned[cursor] === ' ') cursor++;
      const inner = extractBraceGroup(cleaned, cursor);
      i = inner.endIdx;
      nodes.push(
        <span key={`${keyPrefix}-sqrt-${i}`} className="inline-flex items-baseline">
          <span>√(</span>
          {renderMathNodes(inner.content, `${keyPrefix}-sq-${i}`)}
          <span>)</span>
        </span>
      );
      continue;
    }

    if (cleaned[i] === '^' && i + 1 < cleaned.length) {
      flushBuffer();
      const group = extractBraceGroup(cleaned, i + 1);
      i = group.endIdx;
      nodes.push(
        <sup key={`${keyPrefix}-sup-${i}`} className="text-[0.75em] leading-none">
          {renderMathNodes(group.content, `${keyPrefix}-sp-${i}`)}
        </sup>
      );
      continue;
    }

    if (cleaned[i] === '_' && i + 1 < cleaned.length) {
      flushBuffer();
      const group = extractBraceGroup(cleaned, i + 1);
      i = group.endIdx;
      nodes.push(
        <sub key={`${keyPrefix}-sub-${i}`} className="text-[0.75em] leading-none">
          {renderMathNodes(group.content, `${keyPrefix}-sb-${i}`)}
        </sub>
      );
      continue;
    }

    // Strip leftover backslashes before plain identifiers
    if (cleaned[i] === '\\') {
      i++;
      continue;
    }

    buffer += cleaned[i];
    i++;
  }

  flushBuffer();
  return nodes;
}

function renderInline(text: string): React.ReactNode[] {
  // Handle **bold**, `code`, *italic*, and inline $math$ cleanly without raw syntax
  const tokens = text.split(/(\$\$[^$]+\$\$|\$[^$\n]+\$|\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('$$') && token.endsWith('$$') && token.length > 4) {
      return (
        <span
          key={idx}
          className="block my-2 px-3 py-2 rounded-lg bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 font-mono text-sm text-center text-slate-900 dark:text-sky-200 overflow-x-auto"
        >
          {renderMathNodes(token.slice(2, -2), `dm-${idx}`)}
        </span>
      );
    }
    if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
      return (
        <span
          key={idx}
          className="font-mono text-[0.93em] text-sky-800 dark:text-sky-300 px-0.5"
        >
          {renderMathNodes(token.slice(1, -1), `im-${idx}`)}
        </span>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {renderInline(token.slice(2, -2))}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[0.88em] text-sky-800 dark:text-sky-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function MarkdownMessage({ content }: MarkdownMessageProps) {
  const blocks: React.ReactNode[] = [];
  const lines = content.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Multi-line or single-line $$ ... $$ display math block
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        blocks.push(
          <div
            key={`math-${i}`}
            className="my-2.5 px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-sm text-center text-slate-900 dark:text-sky-200 overflow-x-auto"
          >
            {renderMathNodes(trimmed.slice(2, -2), `blk-${i}`)}
          </div>
        );
        i++;
        continue;
      } else {
        const mathLines: string[] = [trimmed.slice(2)];
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) {
          mathLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          mathLines.push(lines[i].trim().slice(0, -2));
          i++;
        }
        blocks.push(
          <div
            key={`math-${i}`}
            className="my-2.5 px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-sm text-center text-slate-900 dark:text-sky-200 overflow-x-auto"
          >
            {renderMathNodes(mathLines.join(' '), `mblk-${i}`)}
          </div>
        );
        continue;
      }
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-2.5 p-3 rounded-lg bg-slate-900 text-slate-100 dark:bg-slate-950 border border-slate-800 font-mono text-xs overflow-x-auto leading-relaxed"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal divider (--- or ***)
    if (/^[-*_]{3,}$/.test(trimmed)) {
      blocks.push(
        <hr key={`hr-${i}`} className="my-3 border-slate-200 dark:border-slate-700" />
      );
      i++;
      continue;
    }

    // Headings (# to ####)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      blocks.push(
        <div
          key={`h-${i}`}
          className={`font-display font-semibold text-slate-900 dark:text-white mt-3 mb-1 ${
            level === 1 ? 'text-base' : 'text-sm'
          }`}
        >
          {renderInline(text)}
        </div>
      );
      i++;
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 space-y-1.5 pl-4 list-disc">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2 space-y-1.5 pl-5 list-decimal">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Blank line
    if (trimmed === '') {
      i++;
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('$$') &&
      !/^[-*_]{3,}$/.test(lines[i].trim()) &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-1.5 leading-relaxed">
        {renderInline(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="text-sm text-slate-700 dark:text-slate-200 space-y-1">{blocks}</div>;
}
