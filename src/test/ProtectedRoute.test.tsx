import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/portal/ProtectedRoute';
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

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects student away from admin routes to /portal', async () => {
    vi.mocked(authApi.me).mockResolvedValue({
      user: {
        id: 'u1',
        email: 'student@learner.mit.edu',
        fullName: 'Student One',
        registrationNumber: null,
        role: 'STUDENT',
        active: true,
        mustChangePassword: false,
        createdAt: '2026-01-01T00:00:00Z',
        domainIds: [],
      },
    });

    render(
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <Routes>
            <Route path="/portal" element={<div>Student Area</div>} />
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<div>Secret Admin Area</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Student Area')).toBeInTheDocument();
    });
    expect(screen.queryByText('Secret Admin Area')).not.toBeInTheDocument();
  });
});
