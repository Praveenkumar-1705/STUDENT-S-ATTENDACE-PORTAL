import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { Button, Card, Input } from '../components/ui';
import { resetPasswordRequest } from '../services/authService';

/**
 * Single-use password reset completion page (/reset-password/:token).
 */
function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPasswordRequest({ token, newPassword });
      setSuccess(res.message || 'Password reset successful.');
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Reset token is invalid or has expired.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-alabaster px-4 py-12">
      <Link to="/" className="mb-6">
        <BrandLogo variant="dark" />
      </Link>

      <Card
        className="w-full max-w-md"
        title="Set New Password"
        subtitle="Single-use password reset link"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <Input
            label="New Password"
            type="password"
            leftIcon={Lock}
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <Input
            label="Confirm New Password"
            type="password"
            leftIcon={Lock}
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={submitting}
          >
            {submitting ? 'Updating...' : 'Reset Password'}
          </Button>
        </form>
      </Card>
    </main>
  );
}

export default ResetPasswordPage;
