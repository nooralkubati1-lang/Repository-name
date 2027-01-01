import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient.js';

export default function AuthDemo() {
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
        setMessage('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (!signingUp && error?.code === 'email_not_confirmed') {
        setMessage('أكّدي بريدك من رابط التأكيد، ثم حاولي الدخول مرة ثانية.');
      } else if (error) {
        setMessage(error.message);
      } else {
        setPassword('');
        if (signingUp && !data.session) {
          setMessage('شيّكي بريدك (حتى الرسائل غير المرغوب فيها). بعد فتح رابط التأكيد، ارجعي وسجّلي الدخول إذا احتجتِ.');
        }
      }
    } catch {
      setMessage('ما قدرنا نكمّل الطلب. تأكدي من الاتصال وحاولي مرة ثانية.');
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
      setMessage('تعذّر تسجيل الخروج. حاولي مرة ثانية.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main lang="ar" dir="rtl" style={{ maxWidth: 380, margin: '2rem auto', padding: '1rem' }}>
      <h2>تجربة الدخول لمجموعة الأحجار</h2>
      {!ready ? <p role="status">جارٍ التحقق من تسجيل الدخول…</p> : session ? (
        <>
          <p role="status">تم تسجيل الدخول باسم <bdi>{session.user.email}</bdi></p>
          <button type="button" onClick={signOut} disabled={busy}>تسجيل الخروج</button>
        </>
      ) : (
        <form onSubmit={submit} style={{ display: 'grid', gap: 12, textAlign: 'start' }}>
          <label htmlFor="auth-email">البريد الإلكتروني</label>
          <input id="auth-email" type="email" dir="ltr" autoComplete="email" required
            value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="auth-password">كلمة المرور</label>
          <input id="auth-password" type="password" dir="ltr" required
            value={password} onChange={(event) => setPassword(event.target.value)} />
          <button type="submit" value="signin" disabled={busy}>تسجيل الدخول</button>
          <button type="submit" value="signup" disabled={busy}>إنشاء حساب تجريبي</button>
        </form>
      )}
      {message && <p role="status">{message}</p>}
    </main>
  );
}
