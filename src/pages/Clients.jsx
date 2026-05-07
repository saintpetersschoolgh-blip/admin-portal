import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchClients();
  }, []);

  async function fetchClients() {
    try {
      const res = await api.get('/api/portal/admin/clients');
      setClients(res.data?.data || []);
    } catch {
      // keep empty
    } finally {
      setLoading(false);
    }
  }

  async function toggleStatus(client) {
    const newStatus = client.status === 'Active' ? 'Suspended' : 'Active';
    setActionLoading(client.id);
    try {
      await api.put(`/api/portal/admin/clients/${client.id}/status`, { status: newStatus });
      setClients((prev) =>
        prev.map((c) => (c.id === client.id ? { ...c, status: newStatus } : c))
      );
    } catch {
      // ignore
    } finally {
      setActionLoading(null);
    }
  }

  function statusBadge(status) {
    const styles = {
      Active: 'bg-emerald-50 text-emerald-700',
      Suspended: 'bg-red-50 text-red-700',
      Inactive: 'bg-gray-100 text-gray-600',
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || styles.Inactive}`}>
        {status}
      </span>
    );
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  if (loading) {
    return <TableSkeleton />;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
        <p className="text-sm text-gray-500 mt-1">Manage all registered clients on the platform</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Name</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">App ID</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Developer ID</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">API Key</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Created</th>
                <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                    No clients found
                  </td>
                </tr>
              ) : (
                clients.map((client, i) => (
                  <tr key={client.id} className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${i % 2 === 1 ? 'bg-gray-50/30' : ''}`}>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">{client.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-mono">
                        {client.clientSupportKey || '—'}
                      </code>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-mono">
                        {client.userSupportKey || '—'}
                      </code>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-mono">
                        {client.apiKeyPreview || '—'}
                      </code>
                    </td>
                    <td className="px-6 py-4">{statusBadge(client.status)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{formatDate(client.createdAt)}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => toggleStatus(client)}
                        disabled={actionLoading === client.id}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 cursor-pointer ${
                          client.status === 'Active'
                            ? 'bg-red-50 text-red-700 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {actionLoading === client.id
                          ? '...'
                          : client.status === 'Active'
                          ? 'Suspend'
                          : 'Activate'}
                      </button>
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
}

function TableSkeleton() {
  return (
    <div>
      <div className="mb-8">
        <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 w-64 bg-gray-100 rounded animate-pulse mt-2" />
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-4 py-3">
            <div className="h-4 flex-1 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 flex-1 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
            <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
