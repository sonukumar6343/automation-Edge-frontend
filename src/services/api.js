
import axios from 'axios';

// Ensure we remove trailing slash if present to avoid double slashes later
const API_URL = (import.meta.env.VITE_API_URL ).replace(/\/$/, "");

console.log("API_URL is:", API_URL);

// Create axios instance for standard JSON requests (like history)
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * GENERATE CODE (Streaming)
 * We use native 'fetch' here because it supports ReadableStreams better than Axios.
 * We return the raw 'response' object so the component can handle the stream reading.
 */
export const generateCode = async (prompt, language) => {
  console.log("Starting Stream for:", language);
  
  const response = await fetch(`${API_URL}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt, language }),
  });

  if (!response.ok) {
    throw new Error(response.statusText || 'Failed to start generation');
  }

  // Return the full response object (not response.json()) 
  // so App.jsx can access response.body.getReader()
  return response; 
};

/**
 * FETCH HISTORY (Standard JSON)
 * We keep using Axios here because it's cleaner for standard data fetching.
 */
export const fetchHistory = async (page = 1, limit = 5) => {
  const response = await api.get('/history', {
    params: { page, limit }
  });
  console.log("history",response.data);
  return response.data;
};

export default api;