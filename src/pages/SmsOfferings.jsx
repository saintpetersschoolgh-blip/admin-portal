import { useEffect, useState } from 'react';
import api from '../api/axios';

const PROVIDERS = ['TWILIO', 'HUBTEL', 'AFRICAS_TALKING'];
const AUTH_SCHEMES = ['BASIC', 'API_KEY', 'BEARER'];

const emptyForm = {
  displayName: '',
  provider: 'HUBTEL',
  authScheme: 'API_KEY',
  apiKey: '',
  pricePerSms: '1',
  enabled: true,
};

export default function SmsOfferings() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState(null);
  const [formError, setFormError] = useState('');

  async function fetchItems() {
    try {
      const res = await api.get('/api/portal/admin/sms-provider-offerings');
      setItems(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchItems();
  }, []);

  function openCreate() {
    setFormError('');
    setForm({ ...emptyForm, id: null });
  }

  function openEdit(row) {
    setFormError('');
    setForm({
      id: row.id,
      displayName: row.displayName || '',
      provider: row.provider || 'HUBTEL',
      authScheme: row.authScheme || 'API_KEY',
      apiKey: row.apiKey || '',
      pricePerSms: row.pricePerSms != null ? String(row.pricePerSms) : '0',
      enabled: !!row.enabled,
    });
  }

  function closeForm() {
    setForm(null);
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!form.displayName.trim() || !form.apiKey.trim()) {
      setFormError('Fill in display name and API key.');
      return;
    }
    const price = Number.parseFloat(String(form.pricePerSms).trim());
    if (Number.isNaN(price) || price < 0) {
      setFormError('Price per SMS must be a non-negative number.');
      return;
    }
    setSaving(true);
    const body = {
      displayName: form.displayName.trim(),
      provider: form.provider,
      authScheme: form.authScheme,
      apiKey: form.apiKey.trim(),
      pricePerSms: price,
      enabled: form.enabled,
    };
    try {
      if (form.id) {
        await api.put(`/api/portal/admin/sms-provider-offerings/${form.id}`, body);
      } else {
        await api.post('/api/portal/admin/sms-provider-offerings', body);
      }
      closeForm();
      await fetchItems();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this SMS offering? Apps using it will fall back to the platform default.'))
      return;
    setDeletingId(id);
    try {
      await api.delete(`/api/portal/admin/sms-provider-offerings/${id}`);
      await fetchItems();
    } catch {
      // ignore
    } finally {
      setDeletingId(null);
    }
  }

  function maskSecret(s) {
    if (!s) return '—';
    if (s.length <= 4) return '••••';
    return `${s.slice(0, 4)}…`;
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-64" />
        <div className="h-64 bg-gray-100 rounded-xl" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">SMS provider offerings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Platform catalog of SMS gateways and GHS price per successful SMS. Developers choose one offering per
            account in the dev portal.
          </p>
        </div>
        {!form && (
          <button
            type="button"
            onClick={openCreate}
            className="shrink-0 inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#312e81] hover:bg-[#3730a3] transition-colors cursor-pointer"
          >
            Add offering
          </button>
        )}
      </div>

      {form && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4 max-w-2xl"
        >
          <h2 className="text-lg font-semibold text-gray-900">{form.id ? 'Edit offering' : 'New offering'}</h2>
          {formError && (
            <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{formError}</div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                Display name
              </label>
              <input
                type="text"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
                placeholder="e.g. Production Hubtel"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Provider</label>
              <select
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 bg-white"
              >
                {PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                Auth scheme
              </label>
              <select
                value={form.authScheme}
                onChange={(e) => setForm({ ...form, authScheme: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 bg-white"
              >
                {AUTH_SCHEMES.map((s) => (
                  <option key={s} value={s}>
                    {s === 'API_KEY' ? 'API_KEY (ApiKey)' : s}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">
                BASIC: store clientId:clientSecret in API key. BEARER / API_KEY: store token or key as configured for
                the provider.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                Price (GHS / SMS)
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.0001"
                value={form.pricePerSms}
                onChange={(e) => setForm({ ...form, pricePerSms: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">API key</label>
              <input
                type="text"
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
                autoComplete="off"
              />
            </div>
            <div className="sm:col-span-2 flex items-center gap-2">
              <input
                id="offering-enabled"
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="offering-enabled" className="text-sm text-gray-700">
                Enabled (visible to developers)
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#312e81] hover:bg-[#3730a3] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving…' : form.id ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">Name</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">
                  Provider
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">
                  Auth
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">
                  GHS / SMS
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">
                  Credential
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">
                  Status
                </th>
                <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                    No offerings yet. Create an enabled Hubtel offering for platform default SMS.
                  </td>
                </tr>
              ) : (
                items.map((row, i) => (
                  <tr
                    key={row.id}
                    className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${
                      i % 2 === 1 ? 'bg-gray-50/30' : ''
                    }`}
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{row.displayName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{row.provider}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{row.authScheme}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 tabular-nums">
                      {row.pricePerSms != null ? Number(row.pricePerSms).toFixed(4) : '—'}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500 font-mono">key {maskSecret(row.apiKey)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          row.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {row.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        disabled={!!form}
                        className="text-xs font-medium text-indigo-700 hover:text-indigo-900 disabled:opacity-40 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row.id)}
                        disabled={deletingId === row.id || !!form}
                        className="text-xs font-medium text-red-600 hover:text-red-800 disabled:opacity-40 cursor-pointer"
                      >
                        {deletingId === row.id ? '…' : 'Delete'}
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
