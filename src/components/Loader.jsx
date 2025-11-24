import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = ({ message = 'Loading...' }) => {
  return (
    <div className="bg-slate-800 rounded-xl p-12 text-center shadow-2xl">
      <Loader2 className="w-12 h-12 animate-spin text-purple-400 mx-auto mb-4" />
      <p className="text-slate-400 text-lg">{message}</p>
    </div>
  );
};

export default Loader;