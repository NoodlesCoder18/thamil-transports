import React, { useState } from 'react';
import { Redirect } from 'react-router-dom';
import { PageLinks, Endpoints } from '../common/Constants';
import { useAuth } from '../common/context/AuthContext';
import { useApiMutation } from '../common/hooks/useApiMutation';
import { Payload } from '../common/types/DataTypes';
import { toast } from 'react-toastify';
import LogisticsIcon from '../assets/Thamil_Transports_logo.png';

const Login: React.FC = () => {
  const { login, isAuthenticated, loading } = useAuth();
  const [formData, setFormData] = useState<Payload.LoginForm>({ username: '', password: '' });
  const [errors, setErrors] = useState<Partial<Payload.LoginForm>>({});
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: doLogin, isPending } = useApiMutation<any, { mobile: string; password: string }>({
    onSuccess: (response) => {
      if (!response.status) {
        toast.error(response.message || 'Invalid credentials');
        return;
      }
      login({
        success: true,
        message: 'Login successful',
        data: {
          app_user_display_name: response.username,
          app_user_type: 1,
          access_token: response.access_token,
          refresh_token: response.refresh_token,
        },
      });
      toast.success('Login successful');
    },
    onError: () => {
      toast.error('Login failed. Please try again.');
    },
  });

  if (loading) return null;
  if (isAuthenticated) return <Redirect to={PageLinks.DASHBOARD} />;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Partial<Payload.LoginForm> = {};
    if (!formData.username) newErrors.username = 'Username is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    doLogin({ url: Endpoints.Login, method: 'post', body: { mobile: formData.username, password: formData.password } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="h-2" style={{ background: 'linear-gradient(90deg, #2F6B1B 0%, #5FAE2E 50%, #A6E063 100%)' }}></div>
          
          {/* Reduced padding from p-8 to p-6 */}
          <div className="p-6">
            {/* Logo and Title Section - Original logo size, reduced spacing */}
            <div className="text-center mb-4">
              {/* Logo - ORIGINAL SIZE restored */}
              <div className="flex justify-center mb-3">
                <img src={LogisticsIcon} alt="Thamil Transport" style={{ width: '256px', height: '90px', objectFit: 'contain' }} />
              </div>
              <h1 className="text-2xl font-bold text-gray-800">Thamil Transports</h1>
              <p className="text-sm text-gray-500 mt-0.5">Sign in to your account</p>
            </div>

            <form onSubmit={handleLogin}>
              {/* Username Field */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Username / Mobile</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errors.username ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                    }`}
                    style={{ '--tw-ring-color': '#8FD14F' } as any}
                    placeholder="Enter your mobile number or username"
                    disabled={isPending}
                  />
                </div>
                {errors.username && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {errors.username}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div className="mb-5">
                <label className="block text-sm font-semibold text-gray-800 mb-1.5">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={`w-full pl-10 pr-12 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                      errors.password ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'
                    }`}
                    style={{ '--tw-ring-color': '#8FD14F' } as any}
                    placeholder="login"
                    disabled={isPending}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                    disabled={isPending}
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isPending}
                className="w-full text-white font-semibold py-2.5 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(90deg, #2F6B1B 0%, #5FAE2E 100%)', boxShadow: '0 4px 15px rgba(95,174,46,0.4)' }}
              >
                {isPending ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    LOGGING IN...
                  </>
                ) : (
                  'LOGIN'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;