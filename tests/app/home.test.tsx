import { createElement } from 'react';
import { render, screen } from '@testing-library/react';
import HomePage from '@/app/page';

describe('HomePage', () => {
  it('renders the workspace shell heading', () => {
    render(createElement(HomePage));

    expect(
      screen.getByRole('heading', { name: /workspace shell/i }),
    ).toBeInTheDocument();
  });
});
