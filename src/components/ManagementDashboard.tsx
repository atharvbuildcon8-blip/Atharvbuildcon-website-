import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Building2,
  CalendarCheck,
  Database,
  Layers,
  LogIn,
  LogOut,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { VERIFIED_PROJECTS } from '../data/verifiedPortfolio';
import {
  ADMIN_EMAIL,
  createCleanId,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  BLUEPRINT_LIMITS,
  type CompanySettings,
  type EnquiryRecord,
  type EnquiryStatus,
  type ProjectRecord,
  type ProjectStatus,
  type SavedLayoutRecord,
} from '../types/realestate';

interface ManagementDashboardProps {
  isOpen: boolean;
  user: User | null;
  isAdmin: boolean;
  projects: ProjectRecord[];
  companySettings: CompanySettings;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProjectsUpdated: () => Promise<void>;
  onSettingsUpdated: (next: CompanySettings) => void;
  onClose: () => void;
}

export function ManagementDashboard({
  isOpen,
  user,
  isAdmin,
  projects,
  companySettings,
  onSignIn,
  onSignOut,
  onProjectsUpdated,
  onSettingsUpdated,
  onClose,
}: ManagementDashboardProps) {
  const [activeTab, setActiveTab] = useState<'enquiries' | 'projects' | 'layouts' | 'settings'>(
    'enquiries'
  );
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [savedLayouts, setSavedLayouts] = useState<SavedLayoutRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // New / Edit Project Form
  const [projectTitle, setProjectTitle] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>('Upcoming');
  const [projectConfigs, setProjectConfigs] = useState('2 BHK, 3 BHK');
  const [projectAvailable, setProjectAvailable] = useState('');
  const [projectHighlights, setProjectHighlights] = useState('');
  const [projectImageUrl, setProjectImageUrl] = useState('/assets/aistudio/IMG_2734_7ad7ce97.jpeg');
  const [savingProject, setSavingProject] = useState(false);

  // Settings Form
  const [settingsForm, setSettingsForm] = useState<CompanySettings>(companySettings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsForm(companySettings);
  }, [companySettings]);

  const loadDashboardData = async () => {
    if (!user) return;
    setLoadingData(true);
    setErrorMessage(null);
    try {
      const enquiriesCol = collection(db, 'enquiries');
      const eq = isAdmin
        ? query(enquiriesCol, orderBy('createdAt', 'desc'), limit(50))
        : query(
            enquiriesCol,
            where('ownerUid', '==', user.uid),
            limit(50)
          );
      const eqSnap = await getDocs(eq);
      const eqList: EnquiryRecord[] = eqSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<EnquiryRecord, 'id'>),
      }));
      setEnquiries(eqList);

      const layoutsCol = collection(db, 'savedLayouts');
      const lq = isAdmin
        ? query(layoutsCol, limit(30))
        : query(layoutsCol, where('ownerUid', '==', user.uid), limit(30));
      const lqSnap = await getDocs(lq);
      const lList: SavedLayoutRecord[] = lqSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SavedLayoutRecord, 'id'>),
      }));
      setSavedLayouts(lList);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to load dashboard records.'
      );
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      loadDashboardData();
    }
  }, [isOpen, user?.uid, isAdmin]);

  if (!isOpen) return null;

  const handleSeedVerifiedPortfolio = async () => {
    if (!user || !isAdmin) return;
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      for (const proj of VERIFIED_PROJECTS) {
        await setDoc(doc(db, 'projects', proj.id), {
          title: proj.title,
          location: proj.location,
          status: proj.status,
          configurations: proj.configurations,
          availableApartments: proj.availableApartments,
          highlights: proj.highlights,
          imageUrl: proj.imageUrl,
          secondaryImageUrl: proj.secondaryImageUrl || '',
          amenities: proj.amenities || [],
          featured: proj.featured,
          sortOrder: proj.sortOrder,
          updatedBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await onProjectsUpdated();
      setStatusMessage('Verified Atharv Buildcon portfolio synced to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'projects');
    }
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setErrorMessage(null);
    setStatusMessage(null);

    const title = projectTitle.trim().slice(0, BLUEPRINT_LIMITS.PROJECT_TITLE_MAX);
    const location = projectLocation.trim().slice(0, BLUEPRINT_LIMITS.LOCATION_MAX);
    const configs = projectConfigs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, BLUEPRINT_LIMITS.CONFIGURATIONS_MAX);
    const available = projectAvailable.trim().slice(0, BLUEPRINT_LIMITS.AVAILABLE_MAX);
    const highlights = projectHighlights.trim().slice(0, BLUEPRINT_LIMITS.HIGHLIGHTS_MAX);
    const imageUrl = projectImageUrl.trim().slice(0, BLUEPRINT_LIMITS.URL_MAX);

    if (
      title.length < 2 ||
      location.length < 2 ||
      configs.length === 0 ||
      available.length < 2 ||
      highlights.length < 2 ||
      !imageUrl
    ) {
      setErrorMessage('Please complete all project fields.');
      return;
    }

    setSavingProject(true);
    const projectId = createCleanId('proj');
    try {
      await setDoc(doc(db, 'projects', projectId), {
        title,
        location,
        status: projectStatus,
        configurations: configs,
        availableApartments: available,
        highlights,
        imageUrl,
        featured: true,
        sortOrder: projects.length + 1,
        updatedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProjectTitle('');
      setProjectLocation('');
      setProjectAvailable('');
      setProjectHighlights('');
      await onProjectsUpdated();
      setStatusMessage(`Project "${title}" published to Firestore.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `projects/${projectId}`);
    } finally {
      setSavingProject(false);
    }
  };

  const handleUpdateProjectStatus = async (project: ProjectRecord, nextStatus: ProjectStatus) => {
    if (!user || !isAdmin) return;
    try {
      await updateDoc(doc(db, 'projects', project.id), {
        status: nextStatus,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await onProjectsUpdated();
      setStatusMessage(`Updated "${project.title}" status to ${nextStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `projects/${project.id}`);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!user || !isAdmin) return;
    try {
      await deleteDoc(doc(db, 'projects', projectId));
      await onProjectsUpdated();
      setStatusMessage('Project removed from Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `projects/${projectId}`);
    }
  };

  const handleUpdateEnquiryStatus = async (enquiryId: string, nextStatus: EnquiryStatus) => {
    if (!user || !isAdmin) return;
    try {
      await updateDoc(doc(db, 'enquiries', enquiryId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) =>
        prev.map((item) => (item.id === enquiryId ? { ...item, status: nextStatus } : item))
      );
      setStatusMessage(`Enquiry status updated to ${nextStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiryId}`);
    }
  };

  const handleDeleteSavedLayout = async (layoutId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'savedLayouts', layoutId));
      setSavedLayouts((prev) => prev.filter((l) => l.id !== layoutId));
      setStatusMessage('Saved floor layout removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `savedLayouts/${layoutId}`);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setSavingSettings(true);
    setErrorMessage(null);
    try {
      const payload = {
        companyName: settingsForm.companyName.trim().slice(0, 120) || 'Atharv Buildcon Group',
        email: settingsForm.email.trim().slice(0, 160) || ADMIN_EMAIL,
        phone: settingsForm.phone.trim().slice(0, 30),
        whatsapp: settingsForm.whatsapp.trim().slice(0, 20),
        address:
          settingsForm.address.trim().slice(0, 300) ||
          'Atlantis, Indrayaninagar, Pradhikaran, Pune, Maharashtra, India',
        instagramUrl: settingsForm.instagramUrl.trim().slice(0, 300),
        linkedinUrl: settingsForm.linkedinUrl.trim().slice(0, 300),
        facebookUrl: settingsForm.facebookUrl.trim().slice(0, 300),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'settings', 'company'), payload);
      onSettingsUpdated(settingsForm);
      setStatusMessage('Company contact settings updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/company');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#081121]/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Project and Enquiry Management Portal"
    >
      <div className="bg-[#FAF9F6] text-[#14171F] w-full max-w-6xl border border-[#C8A258]/40 shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#0B162B] text-white px-6 py-4 flex items-center justify-between border-b border-[#C8A258]/30">
          <div>
            <p className="text-xs tracking-[0.16em] uppercase text-[#C8A258] font-medium">
              Atharv Buildcon Group Portal
            </p>
            <h3 className="font-display text-2xl text-white">
              {isAdmin ? 'Project & Enquiry Management Dashboard' : 'My Enquiries & Saved Layouts'}
            </h3>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-3 text-xs text-white/80">
                <span>{user.email}</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close management portal"
              className="p-2 text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {!user ? (
          <div className="p-10 md:p-14 text-center max-w-xl mx-auto">
            <Building2 className="w-10 h-10 text-[#C8A258] mx-auto mb-4" />
            <h4 className="font-display text-3xl text-[#0B162B] mb-3">
              Sign In to Your Account
            </h4>
            <p className="text-sm text-[#14171F]/75 leading-relaxed mb-6">
              Sign in with Google to track your property enquiries, site visit bookings, and saved floor layouts—or access the Atharv Buildcon Group project & enquiry management dashboard as an authorized administrator.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#0B162B] text-white text-sm font-semibold hover:bg-[#162749] transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#C8A258]" />
              <span>Continue with Google</span>
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0B162B]/10 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiries')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'enquiries'
                      ? 'bg-[#0B162B] text-white'
                      : 'bg-white border border-[#0B162B]/15 text-[#0B162B] hover:border-[#C8A258]'
                  }`}
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  <span>{isAdmin ? 'Enquiries & Site Visits' : 'My Enquiries'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('layouts')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'layouts'
                      ? 'bg-[#0B162B] text-white'
                      : 'bg-white border border-[#0B162B]/15 text-[#0B162B] hover:border-[#C8A258]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Saved Layouts</span>
                </button>
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === 'projects'
                          ? 'bg-[#0B162B] text-white'
                          : 'bg-white border border-[#0B162B]/15 text-[#0B162B] hover:border-[#C8A258]'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Manage Projects</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === 'settings'
                          ? 'bg-[#0B162B] text-white'
                          : 'bg-white border border-[#0B162B]/15 text-[#0B162B] hover:border-[#C8A258]'
                      }`}
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Contact Settings</span>
                    </button>
                  </>
                )}
              </div>

              <span className="text-xs text-[#14171F]/60">
                {isAdmin ? 'Admin Access Verified' : 'Homebuyer Account'}
              </span>
            </div>

            {statusMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                {statusMessage}
              </div>
            )}
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800">
                {errorMessage}
              </div>
            )}

            {/* Enquiries Tab */}
            {activeTab === 'enquiries' && (
              <div className="space-y-4">
                {loadingData ? (
                  <p className="text-sm text-[#14171F]/60">Loading enquiries...</p>
                ) : enquiries.length === 0 ? (
                  <div className="bg-white border border-[#0B162B]/12 p-8 text-center">
                    <p className="text-sm text-[#14171F]/70">
                      No property enquiries or site visit bookings recorded yet.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto bg-white border border-[#0B162B]/12">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#0B162B]/10 text-xs uppercase tracking-wider text-[#14171F]/60">
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">Project & Config</th>
                          <th className="py-3 px-4">Type & Visit Slot</th>
                          <th className="py-3 px-4">Status</th>
                          {isAdmin && <th className="py-3 px-4">Update</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0B162B]/10 text-xs">
                        {enquiries.map((item) => (
                          <tr key={item.id}>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#0B162B]">{item.customerName}</p>
                              <p className="text-[#14171F]/70 tabular-nums">{item.phone}</p>
                              <p className="text-[#14171F]/60">{item.email}</p>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#0B162B]">{item.projectName}</p>
                              <p className="text-[#14171F]/70">{item.configuration}</p>
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#0B162B]">{item.enquiryType}</p>
                              {item.preferredDate && (
                                <p className="text-[#14171F]/70 tabular-nums">
                                  {item.preferredDate} {item.preferredTime || ''}
                                </p>
                              )}
                              {item.message && (
                                <p className="text-[#14171F]/60 max-w-xs truncate mt-0.5">
                                  {item.message}
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#0B162B]">
                              {item.status}
                            </td>
                            {isAdmin && (
                              <td className="py-3 px-4">
                                <select
                                  value={item.status}
                                  onChange={(e) =>
                                    handleUpdateEnquiryStatus(
                                      item.id,
                                      e.target.value as EnquiryStatus
                                    )
                                  }
                                  className="px-2.5 py-1.5 border border-[#0B162B]/20 bg-[#FAF9F6] text-xs"
                                >
                                  <option value="New">New</option>
                                  <option value="Contacted">Contacted</option>
                                  <option value="Scheduled">Scheduled</option>
                                  <option value="Closed">Closed</option>
                                </select>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Saved Layouts Tab */}
            {activeTab === 'layouts' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedLayouts.length === 0 ? (
                  <div className="md:col-span-2 bg-white border border-[#0B162B]/12 p-8 text-center">
                    <p className="text-sm text-[#14171F]/70">
                      No saved floor layouts yet. Open the Layer Studio from any residence card to customize and save layouts.
                    </p>
                  </div>
                ) : (
                  savedLayouts.map((layout) => (
                    <div
                      key={layout.id}
                      className="bg-white border border-[#0B162B]/12 p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs text-[#C8A258] font-medium">{layout.category}</p>
                        <p className="font-display text-xl text-[#0B162B]">{layout.title}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedLayout(layout.id)}
                        className="p-2 text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete saved layout"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Projects Management Tab (Admin Only) */}
            {activeTab === 'projects' && isAdmin && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-[#0B162B]/12 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-display text-2xl text-[#0B162B]">Add New Project</h4>
                    <button
                      type="button"
                      onClick={handleSeedVerifiedPortfolio}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#F1EDE5] text-[#0B162B] hover:bg-[#DEC284]/40 transition-colors cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5 text-[#C8A258]" />
                      Sync Portfolio
                    </button>
                  </div>

                  <form onSubmit={handleCreateProject} className="space-y-3">
                    <input
                      type="text"
                      required
                      maxLength={120}
                      placeholder="Project Name"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                    <input
                      type="text"
                      required
                      maxLength={160}
                      placeholder="Location (e.g., Pradhikaran, Pune)"
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={projectStatus}
                        onChange={(e) => setProjectStatus(e.target.value as ProjectStatus)}
                        className="px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                      >
                        <option value="Upcoming">Upcoming</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <input
                        type="text"
                        required
                        placeholder="Configs (2 BHK, 3 BHK)"
                        value={projectConfigs}
                        onChange={(e) => setProjectConfigs(e.target.value)}
                        className="px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      placeholder="Available Apartments / Parking Summary"
                      value={projectAvailable}
                      onChange={(e) => setProjectAvailable(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                    <input
                      type="text"
                      required
                      maxLength={500}
                      placeholder="Image URL"
                      value={projectImageUrl}
                      onChange={(e) => setProjectImageUrl(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                    <textarea
                      required
                      rows={3}
                      maxLength={500}
                      placeholder="Architectural & Lifestyle Highlights"
                      value={projectHighlights}
                      onChange={(e) => setProjectHighlights(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                    <button
                      type="submit"
                      disabled={savingProject}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B162B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#162749] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4 text-[#C8A258]" />
                      {savingProject ? 'Publishing...' : 'Publish Project'}
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="bg-white border border-[#0B162B]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs text-[#C8A258] font-medium">
                          {proj.location} · {proj.configurations.join(', ')}
                        </p>
                        <h5 className="font-display text-xl text-[#0B162B]">{proj.title}</h5>
                        <p className="text-xs text-[#14171F]/70 mt-0.5">
                          {proj.availableApartments}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={proj.status}
                          disabled={proj.isSeedDefault}
                          title={
                            proj.isSeedDefault
                              ? 'Click Sync Portfolio to manage this project in Firestore'
                              : 'Update project status'
                          }
                          onChange={(e) =>
                            handleUpdateProjectStatus(proj, e.target.value as ProjectStatus)
                          }
                          className="px-2.5 py-1.5 text-xs border border-[#0B162B]/20 bg-[#FAF9F6] disabled:opacity-50"
                        >
                          <option value="Upcoming">Upcoming</option>
                          <option value="Ongoing">Ongoing</option>
                          <option value="Completed">Completed</option>
                        </select>
                        {!proj.isSeedDefault && (
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj.id)}
                            className="p-2 text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Settings Tab (Admin Only) */}
            {activeTab === 'settings' && isAdmin && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-[#0B162B]/12 p-6 max-w-2xl space-y-4"
              >
                <h4 className="font-display text-2xl text-[#0B162B]">
                  Verified Company Contact & Social Links
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#14171F]/70 mb-1">
                      Official Email
                    </label>
                    <input
                      type="email"
                      required
                      value={settingsForm.email}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, email: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14171F]/70 mb-1">
                      Office Phone
                    </label>
                    <input
                      type="text"
                      placeholder="Enter verified phone"
                      value={settingsForm.phone}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, phone: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14171F]/70 mb-1">
                      WhatsApp Number (with country code, digits only)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 9198XXXXXXXX"
                      value={settingsForm.whatsapp}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, whatsapp: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#14171F]/70 mb-1">
                      Office Location
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.address}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, address: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="url"
                    placeholder="Instagram URL"
                    value={settingsForm.instagramUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                  />
                  <input
                    type="url"
                    placeholder="LinkedIn URL"
                    value={settingsForm.linkedinUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                  />
                  <input
                    type="url"
                    placeholder="Facebook URL"
                    value={settingsForm.facebookUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                    }
                    className="px-3 py-2 text-sm border border-[#0B162B]/20 bg-[#FAF9F6]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2.5 bg-[#0B162B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#162749] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {savingSettings ? 'Saving...' : 'Save Contact Details'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
