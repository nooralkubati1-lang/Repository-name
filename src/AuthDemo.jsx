import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient.js';

// Every visible string lives here, keyed by the app's language, the same way
// App.jsx keeps its `words` dictionary. The language comes from App as a prop.
const words = {
  ar: {
    heading: 'تسجيل الدخول',
    checking: 'جارٍ التحقق من تسجيل الدخول…',
    signedIn: 'تم تسجيل الدخول باسم',
    signOut: 'تسجيل الخروج',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    signIn: 'دخول',
    signUp: 'إنشاء حساب تجريبي',
    badCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    notConfirmed: 'أكّدي بريدك من رابط التأكيد، ثم حاولي الدخول مرة ثانية.',
    checkInbox: 'شيّكي بريدك (حتى الرسائل غير المرغوب فيها). بعد فتح رابط التأكيد، ارجعي وسجّلي الدخول إذا احتجتِ.',
    requestFailed: 'ما قدرنا نكمّل الطلب. تأكدي من الاتصال وحاولي مرة ثانية.',
    signOutFailed: 'تعذّر تسجيل الخروج. حاولي مرة ثانية.',
  },
  en: {
    heading: 'Sign in',
    checking: 'Checking sign-in…',
    signedIn: 'Signed in as',
    signOut: 'Sign out',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    signUp: 'Create test account',
    badCredentials: 'Wrong email or password.',
    notConfirmed: 'Confirm your email from the link we sent, then sign in again.',
    checkInbox: 'Check your inbox (and the spam folder). After opening the confirmation link, come back and sign in if needed.',
    requestFailed: 'We could not complete the request. Check your connection and try again.',
    signOutFailed: 'Could not sign out. Try again.',
  },
};

export default function AuthDemo({ language = 'ar' }) {
  const t = words[language === 'en' ? 'en' : 'ar'];
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  // Supabase sends the current session first, then any changes.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
        setReady(true);
      },
    );
    return () => subscription.unsubscribe();
  }, []);

  async function submit(event) {
    event.preventDefault();
    const signingUp = event.nativeEvent.submitter?.value === 'signup';
    const credentials = { email: email.trim(), password };
    setBusy(true);
    setMessage('');

    try {
      const { data, error } = signingUp
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);

      if (!signingUp && error?.code === 'invalid_credentials') {
        setMessage(t.badCredentials);
      } else if (!signingUp && error?.code === 'email_not_confirmed') {
        setMessage(t.notConfirmed);
      } else if (error) {
        setMessage(error.message);
      } else {
        setPassword('');
        if (signingUp && !data.session) {
          setMessage(t.checkInbox);
        }
      }
    } catch {
      setMessage(t.requestFailed);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) setMessage(error.message);
    } catch {
      setMessage(t.signOutFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main lang={language === 'en' ? 'en' : 'ar'} dir={language === 'en' ? 'ltr' : 'rtl'}
      style={{ maxWidth: 380, margin: '2rem auto', padding: '1rem' }}>
      <h2>{t.heading}</h2>
      {!ready ? <p role="status">{t.checking}</p> : session ? (
        <>
          <p role="status">{t.signedIn} <bdi>{session.user.email}</bdi></p>
          <button type="button" onClick={signOut} disabled={busy}>{t.signOut}</button>
        </>
      ) : (
        <form onSubmit={submit} style={{ display: 'grid', gap: 12, textAlign: 'start' }}>
          <label htmlFor="auth-email">{t.email}</label>
          <input id="auth-email" type="email" dir="ltr" autoComplete="email" required
            value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="auth-password">{t.password}</label>
          <input id="auth-password" type="password" dir="ltr" required
            value={password} onChange={(event) => setPassword(event.target.value)} />
          <button type="submit" value="signin" disabled={busy}>{t.signIn}</button>
          <button type="submit" value="signup" disabled={busy}>{t.signUp}</button>
        </form>
      )}
      {message && <p role="status">{message}</p>}
    </main>
  );
}
