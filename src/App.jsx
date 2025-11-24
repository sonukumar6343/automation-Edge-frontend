
import React, { useState, useEffect, useRef } from 'react';
import GenerateForm from './components/GenerateForm';
import CodeDisplay from './components/CodeDisplay';
import HistoryList from './components/HistoryList';
import Loader from './components/Loader';
import { Code2, History } from 'lucide-react';
import { fetchHistory } from './services/api';

function App() {
  const [activeTab, setActiveTab] = useState('generate');
  
  // Standard Data States
  const [generatedCode, setGeneratedCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  // --- SMOOTH TYPING STATES ---
  const [streamingCode, setStreamingCode] = useState(""); 
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [currentLanguage, setCurrentLanguage] = useState("");
  
  // Ref to hold the raw text from the API (The Buffer)
  const incomingBuffer = useRef(""); 
  // Ref to track if we are currently "typing" onto the screen
  const isTyping = useRef(false);

  useEffect(() => {
    if (activeTab === 'history') {
      loadHistory(currentPage);
    }
  }, [activeTab, currentPage]);

  // --- THE SMOOTH TYPING EFFECT ---
  useEffect(() => {
    let intervalId;

    if (loading || isTyping.current) {
      intervalId = setInterval(() => {
        // Check if there is text in the buffer waiting to be displayed
        if (incomingBuffer.current.length > streamingCode.length) {
          isTyping.current = true;
          
          // Calculate the next character to show
          const nextCharIndex = streamingCode.length;
          
          // SPEED CONTROL: 
          // 1. Take 1 character at a time for slow, smooth typing.
          // 2. Or take 2-3 characters if the buffer is getting too full (dynamic speed)
          const bufferSize = incomingBuffer.current.length - streamingCode.length;
          const chunkSpeed = bufferSize > 50 ? 5 : 1; 

          const nextChunk = incomingBuffer.current.slice(nextCharIndex, nextCharIndex + chunkSpeed);
          
          setStreamingCode((prev) => prev + nextChunk);
        } else if (!loading) {
          // If loading is done AND buffer is empty, stop typing
          isTyping.current = false;
          clearInterval(intervalId);
        }
      }, 15); // Adjust this number: Lower (e.g. 10) = Faster, Higher (e.g. 30) = Slower
    }

    return () => clearInterval(intervalId);
  }, [streamingCode, loading]);


  const loadHistory = async (page) => {
    try {
      setLoading(true);
      const response = await fetchHistory(page);
      setHistory(response.data.generations);
      setPagination(response.data.pagination);
      setError('');
    } catch (err) {
      setError('Failed to load history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (prompt, language) => {
    try {
      setLoading(true);
      setError('');
      setGeneratedCode(null);
      
      // Reset Stream and Buffer
      setStreamingCode(""); 
      incomingBuffer.current = ""; 
      isTyping.current = true;
      
      setCurrentPrompt(prompt);
      setCurrentLanguage(language);
      const API_URL = (import.meta.env.VITE_API_URL ).replace(/\/$/, "");

     const response = await fetch(`${API_URL}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt, language }),
  });

      if (!response.ok) throw new Error(response.statusText);
      if (!response.body) throw new Error("ReadableStream not supported.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        
        
        incomingBuffer.current += chunk; 
      }

    } catch (err) {
      setError('Failed to generate code.');
      console.error(err);
    } finally {
      setLoading(false); 
    }
  };

  const liveGeneration = {
    code: streamingCode,
    prompt: currentPrompt,
    language: currentLanguage,
    createdAt: null 
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Code2 className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">Code Copilot</h1>
          </div>
          <p className="text-purple-200">AI-Powered Code Generation with Gemini</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('generate')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'generate'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Code2 className="w-5 h-5" />
            Generate Code
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <History className="w-5 h-5" />
            History
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {activeTab === 'generate' ? (
          <div className="space-y-6">
            <GenerateForm onGenerate={handleGenerate} loading={loading} />
            
            {/* Show loader only if buffer is empty */}
            {loading && !streamingCode && <Loader message="Initializing AI..." />}
            
            {(generatedCode || streamingCode) && (
              <CodeDisplay 
                generation={generatedCode || liveGeneration} 
              />
            )}
          </div>
        ) : (
          <HistoryList
            history={history}
            pagination={pagination}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}

export default App;