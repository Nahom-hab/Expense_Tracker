import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {  FiAlertCircle, FiLoader, FiGlobe } from 'react-icons/fi';

import useCart from '../zustand/useCart';


const RegisterPage = () => {
  // Replace this with a real state management solution if needed
  const {isEng, setIsEng} = useCart();
  const navigate = useNavigate();

  // --- Translations object for all static text ---
  const translations = {
    title: isEng ? 'Join Our Community!' : 'ማህበረሰባችንን ይቀላቀሉ!',
    subtitle: isEng ? 'Create your account' : 'መለያዎን ይፍጠሩ',
    nameLabel: isEng ? 'Full Name' : 'ሙሉ ስም',
    emailLabel: isEng ? 'Email address' : 'የኢሜል አድራሻ',
    passwordLabel: isEng ? 'Password' : 'የይለፍ ቃል',
    phoneLabel: isEng ? 'Phone Number (Optional)' : 'ስልክ ቁጥር (አማራጭ)',
    nameRequired: isEng ? 'Name is required' : 'ስም ያስፈልጋል',
    nameMin: isEng ? 'Name must be at least 2 characters' : 'ስም ቢያንስ 2 ፊደላት መሆን አለበት',
    emailRequired: isEng ? 'Email is required' : 'የኢሜል አድራሻ ያስፈልጋል',
    invalidEmail: isEng ? 'Invalid email format' : 'ልክ ያልሆነ የኢሜል ቅርጸት',
    passwordRequired: isEng ? 'Password is required' : 'የይለፍ ቃል ያስፈልጋል',
    passwordMin: isEng ? 'Password must be at least 8 characters' : 'የይለፍ ቃል ቢያንስ 8 ፊደላት መሆን አለበት',
    invalidPhone: isEng ? 'Invalid phone number' : 'ልክ ያልሆነ ስልክ ቁጥር',
    register: isEng ? 'Register' : 'ይመዝገቡ',
    processing: isEng ? 'Processing...' : 'በሂደት ላይ...',
    registrationFailed: isEng ? 'Registration failed. Please try again.' : 'ምዝገባ አልተሳካም። እንደገና ይሞክሩ።',
    alreadyHaveAccount: isEng ? 'Already have an account?' : 'መለያ አለዎት?',
    signIn: isEng ? 'Sign in' : 'ይግቡ',
  };

  // --- Yup validation schema with translated error messages ---
  const schema = yup.object().shape({
    name: yup.string().required(translations.nameRequired).min(2, translations.nameMin),
    email: yup.string().required(translations.emailRequired).email(translations.invalidEmail),
    password: yup.string().required(translations.passwordRequired).min(8, translations.passwordMin),
    phone: yup.string().matches(/^\+?\d{10,15}$/, translations.invalidPhone).nullable(),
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
      await axios.post('/api/auth/register', data);
      navigate('/verify-email', { state: { email: data.email } });
    } catch (err) {
      setError(err.response?.data?.message || translations.registrationFailed);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      {/* Language toggle button in the top-right corner */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setIsEng(!isEng)}
          className="flex items-center p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
        >
          <FiGlobe className="text-xl" />
          <span className="ml-2 text-sm font-medium">{isEng ? 'አማርኛ' : 'English'}</span>
        </button>
      </div>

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
          {/* Error message display */}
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
            {/* Full Name Field */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300">
                {translations.nameLabel}
              </label>
              <div className="mt-1">
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  {...register('name')}
                  className={`appearance-none block w-full px-3 py-2 border ${
                    errors.name ? 'border-red-500' : 'border-gray-600'
                  } rounded-md shadow-sm placeholder-gray-500 bg-gray-700 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                />
                {errors.name && (
                  <p className="mt-2 text-sm text-red-400">{errors.name.message}</p>
                )}
              </div>
            </div>

            {/* Email Field */}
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

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                {translations.passwordLabel}
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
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

            {/* Phone Number Field */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-300">
                {translations.phoneLabel}
              </label>
              <div className="mt-1">
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  {...register('phone')}
                  className={`appearance-none block w-full px-3 py-2 border ${
                    errors.phone ? 'border-red-500' : 'border-gray-600'
                  } rounded-md shadow-sm placeholder-gray-500 bg-gray-700 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm`}
                />
                {errors.phone && (
                  <p className="mt-2 text-sm text-red-400">{errors.phone.message}</p>
                )}
              </div>
            </div>

            {/* Register Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <FiLoader className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    {translations.processing}
                  </>
                ) : (
                  translations.register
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
                  {translations.alreadyHaveAccount}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <a
                href="/"
                className="w-full flex justify-center py-2 px-4 border border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                {translations.signIn}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
