import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Home from './page';

describe('Home page', () => {
  it('renders the title', () => {
    render(<Home />);
    expect(screen.getByText('UDI CRM')).toBeDefined();
  });

  it('renders the login link', () => {
    render(<Home />);
    expect(screen.getByText('Iniciar Sesión')).toBeDefined();
  });
});
