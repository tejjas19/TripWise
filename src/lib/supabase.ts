/**
 * TripWise Supabase Client
 * Connects to Supabase Auth & PostgREST when VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured.
 * Automatically falls back to local session storage when environment variables are not set.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    !SUPABASE_URL.includes('your-project-id') &&
    !SUPABASE_ANON_KEY.includes('your-supabase-anon-key')
);

interface AuthResult {
  user: { id: string; email: string; name: string } | null;
  accessToken?: string;
  error?: string;
}

const headers = (token?: string) => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${token || SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
});

export const supabaseAuth = {
  async signUp(email: string, password: string, name: string): Promise<AuthResult> {
    if (!isSupabaseConfigured) {
      return {
        user: { id: `local-${Date.now()}`, email, name },
      };
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          email,
          password,
          data: { full_name: name },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { user: null, error: data.error_description || data.msg || 'Sign up failed' };
      }
      return {
        user: {
          id: data.user?.id || `sb-${Date.now()}`,
          email: data.user?.email || email,
          name: data.user?.user_metadata?.full_name || name,
        },
        accessToken: data.access_token,
      };
    } catch {
      return { user: null, error: 'Network error connecting to Supabase Auth.' };
    }
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    if (!isSupabaseConfigured) {
      return {
        user: {
          id: `local-${btoa(email).slice(0, 8)}`,
          email,
          name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        },
      };
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { user: null, error: data.error_description || data.msg || 'Invalid email or password' };
      }
      return {
        user: {
          id: data.user?.id || `sb-${Date.now()}`,
          email: data.user?.email || email,
          name: data.user?.user_metadata?.full_name || email.split('@')[0],
        },
        accessToken: data.access_token,
      };
    } catch {
      return { user: null, error: 'Network error connecting to Supabase Auth.' };
    }
  },

  getGoogleOAuthUrl(): string | null {
    if (!isSupabaseConfigured) return null;
    const redirectTo = encodeURIComponent(window.location.origin);
    return `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
  },

  async resetPassword(email: string): Promise<{ ok: boolean; error?: string }> {
    if (!isSupabaseConfigured) {
      return { ok: true };
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        return { ok: false, error: data.msg || 'Unable to send reset email' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error requesting password reset.' };
    }
  },
};

export const supabaseDb = {
  async upsertRow(table: string, row: Record<string, unknown>, token?: string): Promise<void> {
    if (!isSupabaseConfigured || !token) return;
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
        method: 'POST',
        headers: {
          ...headers(token),
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify(row),
      });
    } catch {
      // Non-blocking sync; local state remains authoritative during offline sessions.
    }
  },
};
