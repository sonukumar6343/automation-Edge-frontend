import React from 'react';
import { History } from 'lucide-react';
import CodeDisplay from './CodeDisplay';
import Pagination from './Pagination';
import Loader from './Loader';

const HistoryList = ({ history, pagination, currentPage, onPageChange, loading }) => {
  if (loading && history.length === 0) {
    return <Loader message="Loading history..." />;
  }

  if (history.length === 0) {
    return (
      <div className="bg-slate-800 rounded-xl p-12 text-center shadow-2xl">
        <History className="w-12 h-12 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400 text-lg">No generation history yet</p>
        <p className="text-slate-500 text-sm mt-2">
          Generate your first code to see it here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">
          Generation History
        </h2>
        <span className="text-slate-400 text-sm">
          {pagination.totalItems} total generations
        </span>
      </div>

      {history.map((generation) => (
        <CodeDisplay key={generation.id} generation={generation} />
      ))}

      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={pagination.totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
};

export default HistoryList;