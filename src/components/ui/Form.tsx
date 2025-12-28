import { ReactNode, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';
import { LucideIcon } from 'lucide-react';

interface FormFieldProps {
  label: string;
  error?: string;
  helpText?: string;
  required?: boolean;
  children: ReactNode;
}

export const FormField = ({ label, error, helpText, required, children }: FormFieldProps) => {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
      {helpText && !error && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{helpText}</p>
      )}
    </div>
  );
};

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon;
  error?: boolean;
}

export const Input = ({ icon: Icon, error, className = '', ...props }: InputProps) => {
  return (
    <div className="relative">
      {Icon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="h-5 w-5 text-gray-400" />
        </div>
      )}
      <input
        className={`
          block w-full rounded-lg border shadow-sm focus:ring-2 focus:ring-offset-1
          ${Icon ? 'pl-10' : 'pl-3'}
          pr-3 py-2 text-sm
          ${error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-500 dark:border-red-600 dark:focus:border-red-500'
            : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500 dark:border-slate-600 dark:focus:border-primary-500'
          }
          bg-white dark:bg-slate-800
          text-gray-900 dark:text-white
          placeholder-gray-500 dark:placeholder-slate-400
          ${className}
        `}
        {...props}
      />
    </div>
  );
};

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = ({ error, className = '', ...props }: TextareaProps) => {
  return (
    <textarea
      className={`
        block w-full rounded-lg border shadow-sm focus:ring-2 focus:ring-offset-1
        px-3 py-2 text-sm
        ${error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-500 dark:border-red-600 dark:focus:border-red-500'
          : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500 dark:border-slate-600 dark:focus:border-primary-500'
        }
        bg-white dark:bg-slate-800
        text-gray-900 dark:text-white
        placeholder-gray-500 dark:placeholder-slate-400
        ${className}
      `}
      {...props}
    />
  );
};

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  options: Array<{ value: string; label: string }>;
}

export const Select = ({ error, options, className = '', ...props }: SelectProps) => {
  return (
    <select
      className={`
        block w-full rounded-lg border shadow-sm focus:ring-2 focus:ring-offset-1
        px-3 py-2 text-sm
        ${error
          ? 'border-red-300 focus:border-red-500 focus:ring-red-500 dark:border-red-600 dark:focus:border-red-500'
          : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500 dark:border-slate-600 dark:focus:border-primary-500'
        }
        bg-white dark:bg-slate-800
        text-gray-900 dark:text-white
        ${className}
      `}
      {...props}
    >
      <option value="">Select an option</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
};

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: boolean;
}

export const Checkbox = ({ label, error, className = '', ...props }: CheckboxProps) => {
  return (
    <div className="flex items-center">
      <input
        type="checkbox"
        className={`
          h-4 w-4 rounded border focus:ring-2 focus:ring-offset-1
          ${error
            ? 'border-red-300 focus:ring-red-500 text-red-600 dark:border-red-600'
            : 'border-gray-300 focus:ring-primary-500 text-primary-600 dark:border-slate-600'
          }
          ${className}
        `}
        {...props}
      />
      <label className="ml-2 block text-sm text-gray-700 dark:text-slate-300">
        {label}
      </label>
    </div>
  );
};

interface RadioProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: boolean;
}

export const Radio = ({ label, error, className = '', ...props }: RadioProps) => {
  return (
    <div className="flex items-center">
      <input
        type="radio"
        className={`
          h-4 w-4 border focus:ring-2 focus:ring-offset-1
          ${error
            ? 'border-red-300 focus:ring-red-500 text-red-600 dark:border-red-600'
            : 'border-gray-300 focus:ring-primary-500 text-primary-600 dark:border-slate-600'
          }
          ${className}
        `}
        {...props}
      />
      <label className="ml-2 block text-sm text-gray-700 dark:text-slate-300">
        {label}
      </label>
    </div>
  );
};

interface FormGroupProps {
  children: ReactNode;
  className?: string;
}

export const FormGroup = ({ children, className = '' }: FormGroupProps) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {children}
    </div>
  );
};

interface FormActionsProps {
  children: ReactNode;
  className?: string;
}

export const FormActions = ({ children, className = '' }: FormActionsProps) => {
  return (
    <div className={`flex justify-end space-x-3 ${className}`}>
      {children}
    </div>
  );
}; 
