import React from 'react';
import { normalizeEmbedImageUrl, handleEmbedImageError } from '../../../utils/imageUrl.js';

function renderInline(text) {
  if (!text) return null;
  // Support **bold**, *italic*, and [label](url) safely without dangerouslySetInnerHTML
  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong key={match.index} className="font-semibold text-white">
          {raw.slice(2, -2)}
        </strong>
      );
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={match.index} className="italic text-slate-200">
          {raw.slice(1, -1)}
        </em>
      );
    } else if (raw.startsWith('[')) {
      const linkMatch = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const href = linkMatch[2].startsWith('http') || linkMatch[2].startsWith('/') ? linkMatch[2] : '#';
        tokens.push(
          <a
            key={match.index}
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="text-teal-300 underline underline-offset-4 hover:text-teal-200"
          >
            {linkMatch[1]}
          </a>
        );
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

export default function SimpleMarkdown({ content = '' }) {
  const lines = String(content || '').split('\n');
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = (keySeed) => {
    if (listItems.length === 0) return;
    if (listType === 'ol') {
      blocks.push(
        <ol key={`ol-${keySeed}`} className="list-decimal pl-6 space-y-1.5 text-slate-300">
          {listItems.map((it, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(it)}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keySeed}`} className="list-disc pl-6 space-y-1.5 text-slate-300">
          {listItems.map((it, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(it)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(idx);
      blocks.push(
        <h3 key={`h3-${idx}`} className="text-lg font-bold text-white pt-3">
          {renderInline(line.slice(4))}
        </h3>
      );
      return;
    }

    if (line.startsWith('## ')) {
      flushList(idx);
      blocks.push(
        <h2 key={`h2-${idx}`} className="text-xl sm:text-2xl font-bold text-white pt-4 border-b border-white/10 pb-2">
          {renderInline(line.slice(3))}
        </h2>
      );
      return;
    }

    if (line.startsWith('> ')) {
      flushList(idx);
      blocks.push(
        <blockquote
          key={`bq-${idx}`}
          className="border-l-2 border-[#FF5722] bg-white/[0.04] rounded-r-xl px-4 py-3 text-sm text-slate-200 italic"
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      return;
    }

    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushList(idx);
      blocks.push(
        <figure key={`img-${idx}`} className="my-4 space-y-1.5">
          <img
            src={normalizeEmbedImageUrl(imgMatch[2])}
            alt={imgMatch[1] || 'Toàn Mỹ Group Blog'}
            referrerPolicy="no-referrer"
            className="w-full rounded-2xl border border-white/10 object-cover max-h-[420px]"
            onError={(e) => handleEmbedImageError(e, imgMatch[2], '/hhdental/tech-ct-cone-beam.webp')}
          />
          {imgMatch[1] && (
            <figcaption className="text-xs text-slate-400 text-center">{imgMatch[1]}</figcaption>
          )}
        </figure>
      );
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (listType && listType !== 'ul') flushList(idx);
      listType = 'ul';
      listItems.push(line.slice(2));
      return;
    }

    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (listType && listType !== 'ol') flushList(idx);
      listType = 'ol';
      listItems.push(olMatch[1]);
      return;
    }

    flushList(idx);
    blocks.push(
      <p key={`p-${idx}`} className="text-slate-300 leading-relaxed text-pretty">
        {renderInline(line)}
      </p>
    );
  });

  flushList('end');

  return <div className="space-y-3.5 text-sm sm:text-base">{blocks}</div>;
}
