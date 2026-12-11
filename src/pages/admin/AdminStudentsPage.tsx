import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Search, UserPlus } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { adminUserApi, domainApi } from '../../services/portalApi';
import { ApiClientError } from '../../services/apiClient';
import type { Domain, Role, User } from '../../types/portal';

export const AdminStudentsPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [search, setSearch] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('STUDENT');
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvDomainId, setCsvDomainId] = useState('');
  const [csvPassword, setCsvPassword] = useState('LeanIn@2026');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDomains, setEditDomains] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const loadData = async (q?: string) => {
    const [u, d] = await Promise.all([adminUserApi.list({ q }), domainApi.listMyDomains()]);
    setUsers(u);
    setDomains(d);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const created = await adminUserApi.create({
        email,
        fullName,
        registrationNumber: regNo || undefined,
        password,
        role,
        mustChangePassword: true,
        domainIds: role === 'STUDENT' ? selectedDomains : [],
      });
      setEmail('');
      setFullName('');
      setRegNo('');
      setPassword('');
      setSelectedDomains([]);
      setUsers((prev) => [created, ...prev]);
      setMessage(`Account created for ${created.email}.`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to create user');
    }
  };

  const handleCsvImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;
    setError(null);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('file', csvFile);
      if (csvDomainId) fd.append('domainId', csvDomainId);
      fd.append('defaultPassword', csvPassword);
      const res = await adminUserApi.importCsv(fd);
      setCsvFile(null);
      setMessage(`Imported ${res.createdCount} students (${res.skippedCount} skipped).`);
      loadData(search);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'CSV import failed');
    }
  };

  const toggleActive = async (u: User) => {
    const updated = await adminUserApi.update(u.id, { active: !u.active });
    setUsers((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
  };

  const startEditing = (u: User) => {
    setError(null);
    setMessage(null);
    setEditingId(u.id);
    setEditDomains(u.domainIds);
  };

  const saveDomains = async (u: User) => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await adminUserApi.update(u.id, { domainIds: editDomains });
      setUsers((prev) => prev.map((x) => (x.id === u.id ? updated : x)));
      setEditingId(null);
      setMessage(`Domains updated for ${updated.email}.`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to update domains');
    } finally {
      setSaving(false);
    }
  };

  const domainMap = Object.fromEntries(domains.map((d) => [d.id, d.name]));

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">
            Members & User Accounts
          </h1>
          <p className="text-sm text-body-gray mt-1">
            Create student or admin credentials, import cohorts via CSV, and manage account status.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-pink-brand/10 border-2 border-pink-brand text-pink-brand text-sm font-bold">
            {error}
          </div>
        )}
        {message && (
          <div className="p-4 rounded-xl bg-light-bg border-2 border-pink-brand/30 text-navy text-sm font-bold">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Single User Form */}
          <form
            onSubmit={handleCreateUser}
            className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6 space-y-3"
          >
            <h2 className="font-poppins font-bold text-lg text-navy flex items-center gap-2">
              <UserPlus size={19} className="text-pink-brand" /> Create Member Account
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
                placeholder="Reg. No (optional)"
                className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Temp Password (8+)"
                className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className="px-3 py-2 border-2 border-dark rounded-xl text-sm font-bold text-navy bg-white"
              >
                <option value="STUDENT">Student</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            {role === 'STUDENT' && domains.length > 0 && (
              <div className="pt-1">
                <p className="text-xs font-bold text-navy mb-2">Assign Domains:</p>
                <div className="flex flex-wrap gap-2">
                  {domains.map((d) => {
                    const checked = selectedDomains.includes(d.id);
                    return (
                      <label
                        key={d.id}
                        className={`px-3 py-1 rounded-lg border-2 border-dark text-xs font-bold cursor-pointer ${
                          checked ? 'bg-yellow-accent text-dark' : 'bg-light-bg text-navy'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={() =>
                            setSelectedDomains((prev) =>
                              checked ? prev.filter((id) => id !== d.id) : [...prev, d.id]
                            )
                          }
                        />
                        {d.name}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <button type="submit" className="btn-brutal-primary w-full py-2.5 text-sm">
              Create Account
            </button>
          </form>

          {/* CSV Import */}
          <form
            onSubmit={handleCsvImport}
            className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6 space-y-3"
          >
            <h2 className="font-poppins font-bold text-lg text-navy flex items-center gap-2">
              <FileSpreadsheet size={19} className="text-pink-brand" /> Batch CSV Import (Students)
            </h2>
            <p className="text-xs text-body-gray">
              CSV columns: <code className="bg-light-bg px-1.5 py-0.5 rounded">email,fullName,registrationNumber</code>
            </p>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs font-semibold text-navy border-2 border-dashed border-dark rounded-xl p-3 bg-light-bg"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={csvDomainId}
                onChange={(e) => setCsvDomainId(e.target.value)}
                className="px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
              >
                <option value="">No Default Domain</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    Assign to: {d.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                minLength={8}
                value={csvPassword}
                onChange={(e) => setCsvPassword(e.target.value)}
                placeholder="Default Temp Password"
                className="px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
            </div>
            <button type="submit" disabled={!csvFile} className="btn-brutal-secondary w-full py-2.5 text-sm disabled:opacity-50">
              Import CSV
            </button>
          </form>
        </div>

        {/* User Directory */}
        <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-poppins font-bold text-lg text-navy">All Users ({users.length})</h2>
            <div className="flex gap-2">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && loadData(search)}
                  placeholder="Search name, email, reg no..."
                  className="pl-9 pr-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
                />
              </div>
              <button
                type="button"
                onClick={() => loadData(search)}
                className="px-4 py-2 rounded-xl border-2 border-dark bg-yellow-accent font-bold text-xs text-dark"
              >
                Filter
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-dark text-xs uppercase text-body-gray">
                  <th className="py-2.5 pr-4">Member</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Domains</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/10">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-navy">{u.fullName}</p>
                      <p className="text-xs text-body-gray">
                        {u.email} {u.registrationNumber ? `• ${u.registrationNumber}` : ''}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded border border-dark ${
                          u.role === 'ADMIN' ? 'bg-yellow-accent text-dark' : 'bg-pink-brand/10 text-navy'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-body-gray">
                      {editingId === u.id ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {domains.map((d) => (
                            <label key={d.id} className="flex items-center gap-1 font-bold text-navy cursor-pointer">
                              <input
                                type="checkbox"
                                className="accent-pink-600"
                                checked={editDomains.includes(d.id)}
                                onChange={(e) =>
                                  setEditDomains((prev) =>
                                    e.target.checked ? [...prev, d.id] : prev.filter((id) => id !== d.id)
                                  )
                                }
                              />
                              {d.name}
                            </label>
                          ))}
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => saveDomains(u)}
                            className="px-3 py-1 rounded-lg border-2 border-dark font-bold bg-yellow-accent text-dark disabled:opacity-50"
                          >
                            {saving ? 'Saving…' : 'Save'}
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => setEditingId(null)}
                            className="font-bold text-pink-brand hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span>
                            {u.domainIds.length === 0
                              ? '—'
                              : u.domainIds.map((id) => domainMap[id] ?? id).join(', ')}
                          </span>
                          {u.role === 'STUDENT' && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => startEditing(u)}
                              className="font-bold text-pink-brand hover:underline"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-xs font-bold ${
                          u.active ? 'text-navy' : 'text-pink-brand'
                        }`}
                      >
                        {u.active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => toggleActive(u)}
                        className="px-3 py-1 rounded-lg border-2 border-dark text-xs font-bold bg-light-bg text-navy hover:bg-pink-brand hover:text-white transition-colors"
                      >
                        {u.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
};