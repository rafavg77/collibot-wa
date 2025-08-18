import config from '../config';
import { findUserByPhone, createUser, updateUser, demoteAdminsNotIn } from '../db/models/user';
import { audit } from './logger';

export const ensureAdminUsers = async () => {
  const admins = (config.admin.adminUsers || []).map(a => a.replace('@c.us', '').trim());
  if (!admins.length) return;

  // Promote or create listed admins
  for (const phone of admins) {
    try {
      const existing = await findUserByPhone(phone);
      if (!existing) {
        const created = await createUser({ name: `Admin ${phone}`, phoneNumber: phone, isAdmin: true });
        audit('admin_seed_created', { phone, id: created.id });
      } else if (!existing.isAdmin) {
        await updateUser(existing.id, { isAdmin: true });
        audit('admin_seed_promoted', { phone, id: existing.id });
      } else {
        audit('admin_seed_exists', { phone, id: existing.id });
      }
    } catch (e) {
      audit('admin_seed_error', { phone, error: String(e) });
    }
  }

  // Demote anyone who is admin but not present in ADMIN_USERS
  try {
    const res = await demoteAdminsNotIn(admins);
    audit('admin_seed_demoted_count', { count: res.count });
  } catch (e) {
    audit('admin_seed_demote_error', { error: String(e) });
  }
};

export default ensureAdminUsers;
