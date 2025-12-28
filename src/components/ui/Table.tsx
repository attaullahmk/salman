 
import { ReactNode } from 'react';

interface TableProps {
  children: ReactNode;
  className?: string;
}

const Table = ({ children, className = '' }: TableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className={`min-w-full divide-y divide-gray-200 dark:divide-slate-700 ${className}`}>
        {children}
      </table>
    </div>
  );
};

interface TableHeadProps {
  children: ReactNode;
}

const TableHead = ({ children }: TableHeadProps) => {
  return (
    <thead className="bg-gray-50 dark:bg-slate-800">
      <tr>
        {children}
      </tr>
    </thead>
  );
};

interface TableBodyProps {
  children: ReactNode;
}

const TableBody = ({ children }: TableBodyProps) => {
  return (
    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
      {children}
    </tbody>
  );
};

interface TableRowProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

const TableRow = ({ children, className = '', hover = true }: TableRowProps) => {
  return (
    <tr className={`
      ${hover ? 'hover:bg-gray-50 dark:hover:bg-slate-800/50' : ''}
      ${className}
    `}>
      {children}
    </tr>
  );
};

interface TableCellProps {
  children: ReactNode;
  className?: string;
  header?: boolean;
}

const TableCell = ({ children, className = '', header = false }: TableCellProps) => {
  const Component = header ? 'th' : 'td';
  const baseStyles = header 
    ? 'px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider'
    : 'px-6 py-4 text-sm text-gray-900 dark:text-slate-300';
  
  return (
    <Component className={`${baseStyles} ${className}`}>
      {children}
    </Component>
  );
};

export { Table, TableHead, TableBody, TableRow, TableCell };