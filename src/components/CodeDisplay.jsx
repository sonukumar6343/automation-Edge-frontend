import React, { useState, useEffect, useRef } from 'react';
import { Copy, Check, Terminal, ArrowDown } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { copyToClipboard, formatTimestamp } from '../utils/helpers';
import { LANGUAGES } from '../utils/constants';

const CodeDisplay = ({ generation }) => {
  const [copied, setCopied] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [expandedPrompt, setExpandedPrompt] = useState(false);

  const scrollRef = useRef(null);

  const isStreaming = !generation?.createdAt;

  const handleCopyCode = async () => {
    if (!generation?.code) return;
    const success = await copyToClipboard(generation.code);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyPrompt = async () => {
    if (!generation?.prompt) return;
    const success = await copyToClipboard(generation.prompt);
    if (success) {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  const languageConfig = LANGUAGES.find(l => l.value === generation.language);
  const languageLabel = languageConfig?.label || generation.language || "Text";
  const syntaxLanguage = languageConfig?.value || 'text';

  const timeDisplay = isStreaming ? "Generating..." : formatTimestamp(generation.createdAt);

  useEffect(() => {
    if (!scrollRef.current) return;
    if (isStreaming && isAtBottom) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [generation?.code, isStreaming, isAtBottom]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 10;
    setIsAtBottom(atBottom);
  };

  const scrollToBottom = () => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  };

  return (
    <div className="w-full bg-[#1e1e1e] rounded-xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col">

      {/*  PROMPT HEADER */}
      <div className="px-4 py-3 bg-[#232323] border-b border-[#333] flex justify-between items-start gap-3">
        <div className="flex-1">
          <button
            onClick={() => setExpandedPrompt(!expandedPrompt)}
            className="text-left w-full text-white font-semibold text-base hover:text-purple-300 transition"
          >
            {generation.prompt}
          </button>

          {expandedPrompt && (
            <p className="text-sm text-slate-400 mt-1 leading-relaxed">
              {generation.prompt}
            </p>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
            <Terminal className="w-3.5 h-3.5 text-purple-400" />
            <span>{languageLabel}</span>
            <span className="text-slate-600">•</span>
            <span className={`${isStreaming ? 'text-purple-400 animate-pulse' : ''}`}>
              {timeDisplay}
            </span>
          </div>
        </div>

        {/* COPY PROMPT BUTTON */}
        {generation?.prompt && (
          <button
            onClick={handleCopyPrompt}
            className="flex items-center gap-1 px-2 py-1 bg-slate-700/50 hover:bg-slate-600 text-slate-300 rounded text-xs transition"
          >
            {copiedPrompt ? (
              <>
                <Check className="w-3 h-3 text-green-400" />
                <span className="text-green-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
      </div>

      {/*  FIXED HEIGHT SCROLLABLE CODE AREA */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="relative h-64 md:h-96 lg:h-[32rem] overflow-auto scroll-smooth bg-[#1e1e1e]"
      >
        <SyntaxHighlighter
          language={syntaxLanguage}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: '1.5rem',
            backgroundColor: 'transparent',
            fontSize: '14px',
            lineHeight: '1.5',
            width: '100%',
          }}
          wrapLines={false}
          showLineNumbers
        >
          {generation.code + (isStreaming ? "▋" : "")}
        </SyntaxHighlighter>

        {!isAtBottom && (
          <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#1e1e1e] to-transparent pointer-events-none"></div>
        )}
      </div>

      {/*  SCROLL TO BOTTOM BUTTON */}
      {!isAtBottom && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-4 right-4 bg-slate-700/80 hover:bg-slate-600 text-white p-2 rounded-full shadow-lg"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      )}

      {/*  COPY CODE BUTTON */}
      {generation.code && (
        <div className="px-4 py-2 border-t border-[#333] bg-[#252526] flex justify-end">
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-700/50 hover:bg-slate-600 text-slate-300 rounded text-xs transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-400" />
                <span className="text-green-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default CodeDisplay;

