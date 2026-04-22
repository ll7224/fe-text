import { XMarkIcon } from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';

type PanelCardProps = {
  title: string;
  summary?: string;
  headerContent?: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

export function PanelCard({
  title,
  summary,
  headerContent,
  onClose,
  children,
}: PanelCardProps) {
  return (
    <article className="workspace-panel-card flex h-full min-h-0 flex-col">
      <header className="flex items-start justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-950">
            {title}
          </h2>
          {summary ? (
            <p className="mt-1 text-sm leading-5 text-slate-500">{summary}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {headerContent}
          <button
            type="button"
            aria-label={`Close ${title} panel`}
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {children}
      </div>
    </article>
  );
}
