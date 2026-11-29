import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

/**
 * Reusable table pagination bar driven by backend pagination metadata.
 */
function Pagination({ pagination, onPageChange }) {
  if (!pagination) return null;
  const { page = 1, totalPages = 1, total = 0, limit = 10, hasPrevPage, hasNextPage } = pagination;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:flex-row">
      <p>
        Showing <span className="font-semibold text-oxford">{start}</span>–
        <span className="font-semibold text-oxford">{end}</span> of{' '}
        <span className="font-semibold text-oxford">{total}</span> records
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          leftIcon={ChevronLeft}
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="px-2 font-medium text-oxford">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          rightIcon={ChevronRight}
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

export default Pagination;
