import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FiAlertCircle, FiLoader, FiGlobe } from 'react-icons/fi';
import useCart from '../zustand/useCart';

const LoginPage = () => {
  const { isEng, setIsEng } = useCart(); // Get language state and setter
  const navigate = useNavigate();

  // Translations object
  const translations = {
    title: isEng ? 'Welcome Back!' : 'እንኳን ደህና መጡ!',
    subtitle: isEng ? 'Sign in to your account' : 'ወደ መለያዎ ይግቡ',
    emailLabel: isEng ? 'Email address' : 'የኢሜል አድራሻ',
    passwordLabel: isEng ? 'Password' : 'የይለፍ ቃል',
    emailRequired: isEng ? 'Email is required' : 'የኢሜል አድራሻ ያስፈልጋል',
    invalidEmail: isEng ? 'Invalid email format' : 'ልክ ያልሆነ የኢሜል ቅርጸት',
    passwordRequired: isEng ? 'Password is required' : 'የይለፍ ቃል ያስፈልጋል',
    rememberMe: isEng ? 'Remember me' : 'አስታውሰኝ',
    forgotPassword: isEng ? 'Forgot your password?' : 'የይለፍ ቃልዎን ረሱ?',
    signIn: isEng ? 'Sign in' : 'ይግቡ',
    signingIn: isEng ? 'Signing in...' : 'በመግባት ላይ...',
    orContinue: isEng ? 'Or continue with' : 'ወይም ይቀጥሉ በ',
    loginFailed: isEng ? 'Login failed. Please try again.' : 'መግባት አልተሳካም። እንደገና ይሞክሩ።',
  };

  const schema = yup.object().shape({
    email: yup.string().required(translations.emailRequired).email(translations.invalidEmail),
    password: yup.string().required(translations.passwordRequired),
  });

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (data) => {
    setIsLoading(true);
    setError('');
    try {
      await axios.post('/api/auth/login', data, {
        withCredentials: true,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || translations.loginFailed);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-4xl font-extrabold text-white tracking-tight">
          {translations.title}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-400">
          {translations.subtitle}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-gray-800 py-8 px-4 shadow-xl ring-1 ring-gray-700 sm:rounded-lg sm:px-10">
          {error && (
            <div className="mb-4 bg-red-900/20 border-l-4 border-red-500 p-4 rounded">
              <div className="flex">
                <div className="flex-shrink-0">
                  <FiAlertCircle className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                {translations.emailLabel}
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  className={`appearance-none block w-full px-3 py-2 border ${
                    errors.email ? 'border-red-500' : 'border-gray-600'
                  } rounded-md shadow-sm placeholder-gray-500 bg-gray-700 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-400">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                {translations.passwordLabel}
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  {...register('password')}
                  className={`appearance-none block w-full px-3 py-2 border ${
                    errors.password ? 'border-red-500' : 'border-gray-600'
                  } rounded-md shadow-sm placeholder-gray-500 bg-gray-700 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                />
                {errors.password && (
                  <p className="mt-2 text-sm text-red-400">{errors.password.message}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-600 rounded bg-gray-700"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-300">
                  {translations.rememberMe}
                </label>
              </div>

              <div className="text-sm">
                <a href="/forgot-password" className="font-medium text-indigo-400 hover:text-indigo-300">
                  {translations.forgotPassword}
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <FiLoader className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    {translations.signingIn}
                  </>
                ) : (
                  translations.signIn
                )}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-800 text-gray-500">
                  Don't have an account?
                </span>
              </div>
            </div>

            <div className="mt-6">
              <a
                href="/register"
                className="w-full flex justify-center py-2 px-4 border border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Sign Up
              </a>
            </div>
          </div>
         
        </div>
      </div>

      <div className="absolute top-4 right-4">
        <button
          onClick={() => setIsEng(!isEng)}
          className="flex items-center p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
        >
          <FiGlobe className="text-xl" />
          <span className="ml-2 text-sm font-medium">{isEng ? 'አማርኛ' : 'English'}</span>
        </button>
      </div>
    </div>
  );
};

export default LoginPage;