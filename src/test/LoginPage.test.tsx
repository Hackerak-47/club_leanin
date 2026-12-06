import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { AuthProvider } from '../context/AuthContext';
import { authApi } from '../services/portalApi';

vi.mock('../services/portalApi', () => ({
  authApi: {
    me: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    changePassword: vi.fn(),
  },
}));

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authApi.me).mockRejectedValue(new Error('Not logged in'));
  });

  it('redirects student to /portal after valid login', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      user: {
        id: 'u1',
        email: 'student@learner.mit.edu',
        fullName: 'Student One',
        registrationNumber: '220911001',
        role: 'STUDENT',
        active: true,
        mustChangePassword: false,
        createdAt: '2026-01-01T00:00:00Z',
        domainIds: [],
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/portal" element={<div>Student Portal Home</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'student@learner.mit.edu' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'Secret123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Portal/i }));

    await waitFor(() => {
      expect(screen.getByText('Student Portal Home')).toBeInTheDocument();
    });
  });
});
