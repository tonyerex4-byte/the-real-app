import { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { getUsageCount } from '@/lib/localStore';

// Works for guests too: the daily count lives on the device, the limit comes
// from the admin config, and premium/admin status only exists when signed in.
export function useUsage() {
  const [state, setState] = useState({ loading: true, used: 0, limit: 25, premiumUntil: null, isAdmin: false });

  const refresh = useCallback(async () => {
    const used = getUsageCount();
    let limit = 25;
    let premiumUntil = null;
    let isAdmin = false;

    try {
      const page = await base44.entities.AppConfig.filter({ key: 'main' }, { limit: 1 });
      const cfg = page.items[0] || {};
      if (typeof cfg.daily_free_limit === 'number') limit = cfg.daily_free_limit;
    } catch (e) {
      // Keep the default limit.
    }

    try {
      const me = await base44.auth.me();
      if (me) {
        isAdmin = me.role === 'admin';
        const passes = await base44.entities.PremiumPass.filter(
          { user_email: me.email, status: 'active' },
          { sort: '-activated_until', limit: 1 }
        );
        const pass = passes.items[0];
        premiumUntil =
          !isAdmin && pass && pass.activated_until && new Date(pass.activated_until) > new Date()
            ? pass.activated_until
            : null;
      }
    } catch (e) {
      // Not signed in — guest mode.
    }

    setState({ loading: false, used, limit, premiumUntil, isAdmin });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...state, refresh };
}