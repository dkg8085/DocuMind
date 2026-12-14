'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser } from '@/store/features/auth/loginThunk';
import { registerUser } from '@/store/features/auth/registerThunk';
import { clearAuthFeedback } from '@/store/features/auth/authSlice';
import { useToast } from '@/components/ToastProvider';
import { Icon } from '@/components/Icon';

type AuthMode = 'login' | 'signup';

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const isSignup = mode === 'signup';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const dispatch = useAppDispatch();
  const notify = useToast();
  const { status } = useAppSelector((state) => state.auth);
  const submitting = status === 'loading';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    dispatch(clearAuthFeedback());

    try {
      if (isSignup) {
        await dispatch(registerUser({ name, email, password })).unwrap();
        notify('success', 'Your account was created.');
      } else {
        await dispatch(loginUser({ email, password })).unwrap();
        notify('success', 'Signed in successfully.');
      }
      router.replace('/');
      router.refresh();
    } catch (error) {
      notify('error', typeof error === 'string' ? error : error instanceof Error ? error.message : 'Authentication failed.');
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-top"><Link href="/" className="brand"><span className="brand-mark"><Icon name="brand" /></span><span>documind<span className="brand-ai">.ai</span></span></Link><Link className="auth-back" href="/">← Back to workspace</Link></div>
      <section className="auth-card">
        <span className="eyebrow"><Icon className="sparkle" name="brand" /> YOUR DOCUMENT WORKSPACE</span>
        <h1>{isSignup ? 'Make room for clarity.' : 'Welcome back.'}</h1>
        <p className="auth-subtitle">{isSignup ? 'Create an account to keep your documents and answers together.' : 'Sign in to continue to your document workspace.'}</p>
        <form className="auth-form" onSubmit={submit}>
          {isSignup && <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter Your Name" required /></label>}
          <label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter Your Email" required /></label>
          <label>Password<input type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required /></label>
          <button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'} <span>→</span></button>
        </form>
        <p className="auth-switch">{isSignup ? 'Already have an account?' : 'New to DocuMind AI?'} <Link href={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link></p>
        <p className="auth-privacy">Your documents are designed to stay private to your account.</p>
      </section>
      <p className="auth-footnote">DocuMind AI · Answers grounded in your documents</p>
    </main>
  );
}
