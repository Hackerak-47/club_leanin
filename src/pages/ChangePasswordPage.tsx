import ThemeToggle from '../components/ThemeToggle';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/apiClient';

export const ChangePasswordPage: React.FC = () => {
  const { user, changePassword } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const updated = await changePassword(currentPassword, newPassword);
      navigate(updated.role === 'ADMIN' ? '/admin' : '/portal', { replace: true });
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-bg flex items-center justify-center px-5 py-12 font-inter">
      <ThemeToggle className="!absolute right-5 top-5" />
      <div className="w-full max-w-md bg-white border-3 border-dark rounded-2xl shadow-brutal p-8">
        <div className="inline-flex items-center gap-2 bg-yellow-accent text-dark text-xs font-bold px-3 py-1 rounded-lg border-2 border-dark mb-4">
          <ShieldCheck size={14} /> SECURITY UPDATE
        </div>
        <h1 className="font-poppins text-2xl font-black text-navy">
          {user?.mustChangePassword ? 'Set Your Personal Password' : 'Change Password'}
        </h1>
        <p className="text-sm text-body-gray mt-2">
          {user?.mustChangePassword
            ? 'Please replace your temporary password before continuing to the portal.'
            : 'Choose a strong password of at least 8 characters.'}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-pink-brand/10 border-2 border-pink-brand text-pink-brand text-sm font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="cur-pw" className="block text-sm font-bold text-navy mb-1.5">
              Current Password
            </label>
            <input
              id="cur-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-4 py-2.5 border-3 border-dark rounded-xl text-dark bg-white focus:outline-none focus:ring-2 focus:ring-pink-brand"
            />
          </div>

          <div>
            <label htmlFor="new-pw" className="block text-sm font-bold text-navy mb-1.5">
              New Password
            </label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 border-3 border-dark rounded-xl text-dark bg-white focus:outline-none focus:ring-2 focus:ring-pink-brand"
            />
          </div>

          <div>
            <label htmlFor="confirm-pw" className="block text-sm font-bold text-navy mb-1.5">
              Confirm New Password
            </label>
            <input
              id="confirm-pw"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 border-3 border-dark rounded-xl text-dark bg-white focus:outline-none focus:ring-2 focus:ring-pink-brand"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-brutal-primary w-full mt-2">
            <KeyRound size={17} />
            {submitting ? 'Updating...' : 'Save New Password'}
          </button>
        </form>
      </div>
    </div>
  );
};