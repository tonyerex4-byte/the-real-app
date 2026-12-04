// Premium status helper shared by backend functions.
export async function isPremiumUser(base44, user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  try {
    const passes = await base44.entities.PremiumPass.filter(
      { user_email: user.email, status: 'active' },
      { sort: '-activated_until', limit: 1 }
    );
    const pass = passes.items && passes.items[0];
    return Boolean(pass && pass.activated_until && new Date(pass.activated_until) > new Date());
  } catch (e) {
    return false;
  }
}