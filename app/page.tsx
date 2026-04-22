import { createElement } from 'react';

export default function HomePage() {
  return createElement(
    'main',
    { className: 'min-h-screen bg-slate-100 px-6 py-10 text-slate-900' },
    createElement(
      'div',
      { className: 'mx-auto max-w-5xl' },
      createElement('h1', { className: 'text-3xl font-semibold tracking-tight' }, 'Workspace Shell'),
      createElement(
        'p',
        { className: 'mt-3 max-w-2xl text-sm text-slate-600' },
        'Baseline shell placeholder for the reusable panel workspace.',
      ),
    ),
  );
}
