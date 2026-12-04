import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const all = await base44.entities.User.list();
      setUsers([...all].sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="panel p-5">
      <h2 className="text-sm font-semibold text-foreground">Users who have signed in ({users.length})</h2>
      {users.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No users yet.</p>
      ) : (
        <div className="scroll-thin mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="text-muted-foreground">
              <tr className="border-b border-border">
                <th className="py-2 pr-3 font-medium">Email</th>
                <th className="py-2 pr-3 font-medium">Name</th>
                <th className="py-2 pr-3 font-medium">Role</th>
                <th className="py-2 pr-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-border/60">
                  <td className="py-2 pr-3">{u.email}</td>
                  <td className="py-2 pr-3 text-muted-foreground">{u.full_name || '—'}</td>
                  <td className="py-2 pr-3">
                    <span className={u.role === 'admin' ? 'text-accent' : 'text-muted-foreground'}>{u.role || 'user'}</span>
                  </td>
                  <td className="py-2 pr-3 text-muted-foreground">{u.created_date ? new Date(u.created_date).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}