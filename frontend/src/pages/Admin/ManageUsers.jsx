import React, { useState, useEffect } from 'react';
import { userService } from '../../services/api';
import { 
  Users, UserCheck, Shield, Trash2, Calendar, Search, CircleAlert 
} from 'lucide-react';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await userService.getUsersList();
      if (res.success) {
        setUsers(res.data);
      }
    } catch (err) {
      setError('Could not load users directory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user? All their configured devices, energy logs, and warning sheets will be permanently removed.')) {
      return;
    }
    try {
      const res = await userService.deleteUser(id);
      if (res.success) {
        fetchUsers();
      }
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="h-64 bg-slate-200 dark:bg-dark-800 rounded-3xl animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">User Management Directory</h1>
          <p className="text-sm text-slate-400 dark:text-dark-500">Supervise, inspect profiles, and manage system login accounts.</p>
        </div>

        {/* Search bar */}
        <div className="relative max-w-xs w-full">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-dark-500">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-850 bg-white dark:bg-dark-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-none text-sm shadow-sm"
            placeholder="Search name or email..."
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm border border-red-500/15 flex items-center gap-2">
          <CircleAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats summary mini grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-blue-600/10 text-blue-600 rounded-xl">
            <Users size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 dark:text-dark-550 uppercase tracking-wider block">Consumers</span>
            <h4 className="text-lg font-bold">{users.filter(u => u.role === 'USER').length} Accounts</h4>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-indigo-600/10 text-indigo-600 rounded-xl">
            <Shield size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 dark:text-dark-550 uppercase tracking-wider block">Supervisors</span>
            <h4 className="text-lg font-bold">{users.filter(u => u.role === 'ADMIN').length} Admins</h4>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-green-500/10 text-green-500 rounded-xl">
            <UserCheck size={18} />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 dark:text-dark-550 uppercase tracking-wider block">System Status</span>
            <h4 className="text-lg font-bold text-green-500">All Nodes Active</h4>
          </div>
        </div>
      </div>

      {/* Grid List */}
      <div className="glass-panel rounded-3xl border border-slate-200/50 dark:border-dark-800/50 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-dark-800 text-slate-400 dark:text-dark-500 uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Account ID</th>
                <th className="px-6 py-4">Full Name</th>
                <th className="px-6 py-4">Email Address</th>
                <th className="px-6 py-4">Phone Line</th>
                <th className="px-6 py-4">System Role</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4 text-right">Directory Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-dark-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-400">No matching consumer accounts found.</td>
                </tr>
              ) : (
                filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-dark-900/50 transition-colors">
                    <td className="px-6 py-4 text-slate-500">#{u.id}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800 dark:text-white">{u.name}</td>
                    <td className="px-6 py-4 font-medium">{u.email}</td>
                    <td className="px-6 py-4 text-slate-400">{u.phone || 'No phone registered'}</td>
                    <td className="px-6 py-4">
                      <span className={`
                        px-2 py-0.5 rounded-full text-[10px] font-bold border
                        ${u.role === 'ADMIN' 
                          ? 'bg-blue-600/10 text-blue-600 border-blue-600/20' 
                          : 'bg-slate-500/10 text-slate-500 border-slate-500/20'}
                      `}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-450 flex items-center gap-1.5 mt-1">
                      <Calendar size={12} className="text-slate-400" />
                      <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleDelete(u.id)}
                          className="p-2 bg-red-500/10 hover:bg-red-500 hover:text-white rounded-xl text-red-500 transition-all"
                          title="Delete user"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
