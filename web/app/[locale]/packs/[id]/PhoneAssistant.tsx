"use client";

import { useState } from "react";
import { getDict, type Locale } from "@/lib/i18n";

/**
 * "Use it on your phone" affordance. Shows when a pack ships a
 * platforms/assistant/instructions.md — a flattened, tool-free single prompt
 * deployable as a ChatGPT Custom GPT / Claude Project / Gemini Gem.
 *
 * The instructions file has a short deploy header, then a `---`, then the
 * prompt itself. We copy just the prompt (everything after the first `---`).
 */
export default function PhoneAssistant({
  instructions,
  locale,
}: {
  instructions: string;
  locale: Locale;
}) {
  const t = getDict(locale);
  const [copied, setCopied] = useState(false);

  const promptOnly = (() => {
    const idx = instructions.indexOf("\n---\n");
    return idx >= 0 ? instructions.slice(idx + 5).trim() : instructions.trim();
  })();

  async function copy() {
    try {
      await navigator.clipboard.writeText(promptOnly);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable; the preview below is the fallback */
    }
  }

  return (
    <div className="bg-white border border-stone-200 rounded-lg p-5">
      <p className="text-sm text-stone-600 mb-4">{t.phone.body}</p>
      <button
        type="button"
        onClick={copy}
        className="text-sm bg-stone-900 text-stone-100 rounded-lg px-4 py-2 hover:bg-stone-700 transition-colors"
      >
        {copied ? t.phone.copied : t.phone.copy}
      </button>
      <details className="mt-3">
        <summary className="text-xs text-stone-500 hover:text-stone-700 cursor-pointer">
          {t.phone.preview}
        </summary>
        <pre className="bg-stone-100 text-stone-700 text-xs rounded p-3 mt-2 overflow-x-auto whitespace-pre-wrap">
          <code>{promptOnly}</code>
        </pre>
      </details>
    </div>
  );
}
