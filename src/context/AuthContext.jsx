import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

// Supabase xato xabarlarini o'zbekchaga o'girish
const translate = (msg = '') => {
  const m = msg.toLowerCase();
  if (m.includes('invalid login credentials')) return "Login yoki parol noto'g'ri";
  if (m.includes('already registered') || m.includes('already been registered')) return "Bu email bilan allaqachon ro'yxatdan o'tilgan";
  if (m.includes('email not confirmed')) return "Email tasdiqlanmagan. Supabase'da 'Confirm email' ni o'chiring";
  if (m.includes('password should be at least')) return "Parol kamida 6 ta belgidan iborat bo'lishi kerak";
  if (m.includes('unable to validate email') || m.includes('invalid format')) return "Email manzili noto'g'ri";
  if (m.includes('rate limit')) return "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring";
  if (m.includes('failed to fetch')) return "Serverga ulanib bo'lmadi. Internetni tekshiring";
  return msg;
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Login "osh1" bo'lsa — super admin yaratgan oshxona admini (osh1@restopos.local)
  const signIn = async (login, password) => {
    const l = login.trim().toLowerCase();
    const email = l.includes('@') ? l : `${l}@restopos.local`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(translate(error.message));
  };

  const signUp = async (fullName, email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw new Error(translate(error.message));
    // Email tasdiqlash o'chirilgan bo'lsa, Supabase darhol session qaytaradi
    if (!data.session) {
      throw new Error("Ro'yxatdan o'tdingiz, lekin Supabase email tasdiqlashni talab qilyapti. Dashboard → Authentication → Sign In / Providers → Email → 'Confirm email' ni o'chiring.");
    }
  };

  const signOut = () => supabase.auth.signOut();

  const user = session?.user || null;

  // Rol bazadagi profiles jadvalidan olinadi. Topilmasa — xavfsiz tomonga: 'client'.
  // Supabase sozlanmagan (demo) rejimda — admin.
  const [role, setRole] = useState(supabase ? null : 'admin');
  const [restaurant, setRestaurant] = useState(null); // { id, name, active }
  useEffect(() => {
    if (!supabase) return;
    if (!user) { setRole(null); setRestaurant(null); return; }
    setRole(null);
    supabase.from('profiles').select('role, restaurant_id, restaurants(id, name, active)').eq('id', user.id).maybeSingle()
      .then(async ({ data, error }) => {
        if (error) {
          // multi_restaurant.sql hali ishga tushirilmagan bo'lsa — eski usul
          console.warn('profiles:', error.message);
          const r = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
          setRestaurant(null);
          setRole(r.data?.role === 'admin' ? 'admin' : 'client');
          return;
        }
        const r = data?.restaurants || null;
        setRestaurant(r);
        if (data?.role === 'superadmin') return setRole('superadmin');
        // Bloklangan oshxona admini — admin panelga kira olmaydi
        setRole(data?.role === 'admin' && r?.active !== false ? 'admin' : 'client');
      });
  }, [user?.id]);

  const profile = user
    ? {
        name: user.user_metadata?.full_name || user.email.split('@')[0],
        email: user.email.endsWith('@restopos.local') ? user.email.replace('@restopos.local', '') : user.email,
      }
    : null;

  return (
    <AuthContext.Provider value={{
      enabled: !!supabase, session, user, profile, role, restaurant,
      isAdmin: role === 'admin' || role === 'superadmin', isSuper: role === 'superadmin',
      loading: loading || (!!user && role === null), signIn, signUp, signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
