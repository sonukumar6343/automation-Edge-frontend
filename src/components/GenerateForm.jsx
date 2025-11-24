import React, { useState } from 'react';
import { Code2, Loader2 } from 'lucide-react';
import { LANGUAGES, EXAMPLE_PROMPTS } from '../utils/constants';

const GenerateForm = ({ onGenerate, loading }) => {
  const [prompt, setPrompt] = useState('');
  const [language, setLanguage] = useState('python');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerate(prompt, language);
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-2xl">
      <h2 className="text-xl font-semibold text-white mb-4">
        What do you want to build?
      </h2>

      {/* Example Prompts */}
      <div className="mb-4">
        <p className="text-sm text-slate-400 mb-2">Try these examples:</p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.map((ex, idx) => (
            <button
              key={idx}
              onClick={() => setPrompt(ex)}
              className="text-xs px-3 py-1 bg-slate-700 text-purple-300 rounded-full hover:bg-slate-600 transition-colors"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the code you want to generate..."
          className="w-full bg-slate-900 text-white rounded-lg p-4 mb-4 min-h-32 border border-slate-700 focus:border-purple-500 focus:outline-none resize-none"
          disabled={loading}
        />

        <div className="flex gap-4 items-end flex-col sm:flex-row">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Programming Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-slate-900 text-white rounded-lg p-3 border border-slate-700 focus:border-purple-500 focus:outline-none"
              disabled={loading}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="w-full sm:w-auto px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Code2 className="w-5 h-5" />
                Generate
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default GenerateForm;