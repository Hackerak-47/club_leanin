import React, { useEffect, useState } from 'react';
import { Archive, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { PortalLayout } from '../../components/portal/PortalLayout';
import { adminUserApi, domainApi } from '../../services/portalApi';
import { ApiClientError } from '../../services/apiClient';
import type { Domain, DomainMember, User } from '../../types/portal';

const ACCENT_OPTIONS = [
  { value: 'pink-brand', label: 'Pink Brand' },
  { value: 'yellow-accent', label: 'Yellow Highlight' },
  { value: 'light-bg', label: 'Soft Pink' },
  { value: 'coral', label: 'Coral' },
];

export const AdminDomainsPage: React.FC = () => {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [members, setMembers] = useState<DomainMember[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('pink-brand');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    const [dList, uList] = await Promise.all([
      domainApi.listMyDomains(),
      adminUserApi.list({ role: 'STUDENT' }),
    ]);
    setDomains(dList);
    setStudents(uList);
    if (!selectedDomainId && dList.length > 0) {
      setSelectedDomainId(dList[0].id);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!selectedDomainId) {
      setMembers([]);
      return;
    }
    domainApi.listMembers(selectedDomainId).then(setMembers);
  }, [selectedDomainId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const created = await domainApi.createDomain({ name, description, accentColor });
      setName('');
      setDescription('');
      setDomains((prev) => [...prev, created]);
      setSelectedDomainId(created.id);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Could not create domain');
    }
  };

  const handleToggleActive = async (d: Domain) => {
    const updated = await domainApi.updateDomain(d.id, { active: !d.active });
    setDomains((prev) => prev.map((x) => (x.id === d.id ? updated : x)));
  };

  const handleAssignStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDomainId || !selectedStudentId) return;
    const updated = await domainApi.assignStudents(selectedDomainId, [selectedStudentId]);
    setMembers(updated);
    setSelectedStudentId('');
    loadAll();
  };

  const handleRemoveMember = async (studentId: string) => {
    if (!selectedDomainId) return;
    await domainApi.removeStudent(selectedDomainId, studentId);
    setMembers((prev) => prev.filter((m) => m.studentId !== studentId));
    loadAll();
  };

  const selectedDomain = domains.find((d) => d.id === selectedDomainId) ?? null;
  const memberIds = new Set(members.map((m) => m.studentId));
  const unassignedStudents = students.filter((s) => !memberIds.has(s.id) && s.active);

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-poppins text-2xl sm:text-3xl font-black text-navy">
            Domains & Student Access
          </h1>
          <p className="text-sm text-body-gray mt-1">
            Create learning tracks and control which students can access each domain.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
          {/* Left: Create + Domain List */}
          <div className="space-y-5">
            <form
              onSubmit={handleCreate}
              className="bg-white border-3 border-dark rounded-2xl shadow-brutal-sm p-5 space-y-3"
            >
              <h2 className="font-poppins font-bold text-navy text-base flex items-center gap-2">
                <Plus size={18} className="text-pink-brand" /> Create Domain
              </h2>
              {error && <p className="text-xs font-bold text-pink-brand">{error}</p>}
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Domain Name (e.g. Web Development)"
                className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark"
              />
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short track description..."
                className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm text-dark resize-none"
              />
              <select
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-full px-3 py-2 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
              >
                {ACCENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Domain card accent: {opt.label}
                  </option>
                ))}
              </select>
              <p className="-mt-1 text-xs leading-5 text-body-gray">
                This color highlights the domain icon and label on members’ learning cards. It does not change who can access the domain.
              </p>
              <button type="submit" className="btn-brutal-primary w-full py-2.5 text-sm">
                Create Domain
              </button>
            </form>

            <div className="space-y-3">
              {domains.map((d) => (
                <div
                  key={d.id}
                  onClick={() => setSelectedDomainId(d.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedDomainId(d.id)}
                  className={`p-4 rounded-2xl border-3 border-dark cursor-pointer transition-all ${
                    selectedDomainId === d.id
                      ? 'bg-pink-brand text-white shadow-brutal'
                      : 'bg-white text-navy hover:bg-light-bg shadow-brutal-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-poppins font-bold text-base">{d.name}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleActive(d);
                      }}
                      className={`text-[11px] font-bold px-2 py-0.5 rounded border border-dark ${
                        d.active ? 'bg-pink-brand/15 text-pink-brand' : 'bg-gray-200 dark:bg-[#fff]/10 text-dark'
                      }`}
                    >
                      {d.active ? 'Active' : 'Archived'}
                    </button>
                  </div>
                  <p className={`text-xs mt-1 ${selectedDomainId === d.id ? 'text-white/70' : 'text-body-gray'}`}>
                    {d.studentCount} students • {d.folderCount} folders • {d.resourceCount} materials
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Member Assignment */}
          <div className="bg-white border-3 border-dark rounded-2xl shadow-brutal p-6">
            {!selectedDomain ? (
              <p className="text-sm text-body-gray">Select or create a domain to manage student access.</p>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-gray-200 dark:border-white/10 pb-4">
                  <div>
                    <h2 className="font-poppins text-xl font-bold text-navy">{selectedDomain.name}</h2>
                    <p className="text-sm text-body-gray">{selectedDomain.description || 'No description'}</p>
                  </div>
                  <button
                    onClick={() => handleToggleActive(selectedDomain)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-dark text-xs font-bold bg-light-bg text-navy"
                  >
                    <Archive size={14} /> {selectedDomain.active ? 'Archive Domain' : 'Activate Domain'}
                  </button>
                </div>

                <form onSubmit={handleAssignStudent} className="flex flex-wrap gap-3">
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="flex-1 min-w-[220px] px-3.5 py-2.5 border-2 border-dark rounded-xl text-sm font-semibold text-navy bg-white"
                  >
                    <option value="">Select a student to assign...</option>
                    {unassignedStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.email})
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={!selectedStudentId}
                    className="btn-brutal-primary px-5 py-2.5 text-sm disabled:opacity-50"
                  >
                    <UserPlus size={16} /> Assign Student
                  </button>
                </form>

                <div>
                  <h3 className="font-poppins font-bold text-sm text-navy mb-3 flex items-center gap-2">
                    <Users size={16} className="text-pink-brand" />
                    Assigned Students ({members.length})
                  </h3>
                  {members.length === 0 ? (
                    <p className="text-sm text-body-gray">No students assigned to this domain yet.</p>
                  ) : (
                    <div className="divide-y divide-gray-200 dark:divide-white/10 border-2 border-dark rounded-xl overflow-hidden">
                      {members.map((m) => (
                        <div key={m.studentId} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-navy truncate">{m.fullName}</p>
                            <p className="text-xs text-body-gray truncate">
                              {m.email} {m.registrationNumber ? `• ${m.registrationNumber}` : ''}
                            </p>
                          </div>
                          <button
                            onClick={() => handleRemoveMember(m.studentId)}
                            className="p-2 rounded-lg border-2 border-dark text-pink-brand hover:bg-pink-brand hover:text-white transition-colors"
                            aria-label={`Remove ${m.fullName}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
};