import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LayerStudioModal } from './components/LayerStudioModal';
import { ManagementDashboard } from './components/ManagementDashboard';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ResilientImage } from './components/ResilientImage';
import {
  BRAND_LOGO_URL,
  DEFAULT_COMPANY_SETTINGS,
  GALLERY_ITEMS,
  HERO_TOWER_IMAGE_URL,
  LEGACY_DETAIL_IMAGE_URL,
  RESIDENCE_CATEGORIES,
  VERIFIED_AMENITIES,
  VERIFIED_PROJECTS,
} from './data/verifiedPortfolio';
import {
  auth,
  checkIsAdmin,
  createCleanId,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  BLUEPRINT_LIMITS,
  type CompanySettings,
  type ConfigurationOption,
  type EnquiryType,
  type GalleryItem,
  type ProjectRecord,
  type ProjectStatus,
} from './types/realestate';

export default function App() {
  // Auth & Firebase Readiness
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Portfolio & Settings Data
  const [projects, setProjects] = useState<ProjectRecord[]>(VERIFIED_PROJECTS);
  const [companySettings, setCompanySettings] = useState<CompanySettings>(
    DEFAULT_COMPANY_SETTINGS
  );

  // UI Navigation & Filters
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [projectFilter, setProjectFilter] = useState<'All' | ProjectStatus>('All');
  const [galleryFilter, setGalleryFilter] = useState<'All' | GalleryItem['category']>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Modals: Editable Layer Studio & Management Dashboard
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioCategory, setStudioCategory] = useState<'2 BHK' | '3 BHK' | '4 BHK'>('3 BHK');
  const [dashboardOpen, setDashboardOpen] = useState(false);

  // Enquiry / Site Visit Form State
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interestedProject, setInterestedProject] = useState<string>(VERIFIED_PROJECTS[0].title);
  const [configuration, setConfiguration] = useState<ConfigurationOption>('3 BHK');
  const [enquiryType, setEnquiryType] = useState<EnquiryType>('Enquiry');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('11:00 AM');
  const [message, setMessage] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState<string | null>(null);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    try {
      const q = query(collection(db, 'projects'), orderBy('sortOrder', 'asc'), limit(30));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const fetched: ProjectRecord[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ProjectRecord, 'id'>),
          isSeedDefault: false,
        }));
        setProjects(fetched);
      } else {
        setProjects(VERIFIED_PROJECTS);
      }
    } catch {
      setProjects(VERIFIED_PROJECTS);
    }
  }, []);

  const loadCompanySettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'settings', 'company'));
      if (snap.exists()) {
        const data = snap.data() as Partial<CompanySettings>;
        setCompanySettings({
          ...DEFAULT_COMPANY_SETTINGS,
          ...data,
        });
      }
    } catch {
      // Keep verified default settings if not yet configured in Firestore
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadProjects();
    loadCompanySettings();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminFlag = await checkIsAdmin(currentUser);
        setIsAdmin(adminFlag);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadProjects, loadCompanySettings]);

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'All') return projects;
    return projects.filter((p) => p.status === projectFilter);
  }, [projects, projectFilter]);

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === galleryFilter);
  }, [galleryFilter]);

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Sign-in cancelled or failed:', err);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const jumpToEnquiry = (options?: {
    projectTitle?: string;
    config?: ConfigurationOption;
    type?: EnquiryType;
  }) => {
    if (options?.projectTitle) setInterestedProject(options.projectTitle);
    if (options?.config) setConfiguration(options.config);
    if (options?.type) setEnquiryType(options.type);
    setEnquirySuccess(null);
    setEnquiryError(null);
    const el = document.getElementById('enquiry');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const openStudioForCategory = (cat: '2 BHK' | '3 BHK' | '4 BHK') => {
    setStudioCategory(cat);
    setStudioOpen(true);
  };

  const handleSubmitEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    setEnquirySuccess(null);
    setEnquiryError(null);

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanProject = interestedProject.trim() || 'General Residence Enquiry';
    const cleanMessage = message.trim().slice(0, BLUEPRINT_LIMITS.MESSAGE_MAX);

    if (
      cleanName.length < BLUEPRINT_LIMITS.CUSTOMER_NAME_MIN ||
      cleanName.length > BLUEPRINT_LIMITS.CUSTOMER_NAME_MAX
    ) {
      setEnquiryError('Please enter your full name (2 to 100 characters).');
      return;
    }

    if (!BLUEPRINT_LIMITS.PHONE_REGEX.test(cleanPhone)) {
      setEnquiryError('Please enter a valid contact phone number.');
      return;
    }

    if (!BLUEPRINT_LIMITS.EMAIL_REGEX.test(cleanEmail)) {
      setEnquiryError('Please enter a valid email address.');
      return;
    }

    setSubmittingEnquiry(true);
    const enquiryId = createCleanId('enq');

    try {
      const payload: Record<string, unknown> = {
        customerName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        projectName: cleanProject.slice(0, 120),
        configuration,
        enquiryType,
        status: 'New',
        ownerUid: user && user.emailVerified ? user.uid : 'guest',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (enquiryType === 'Site Visit' && preferredDate) {
        payload.preferredDate = preferredDate.slice(0, 20);
        payload.preferredTime = preferredTime.slice(0, 20);
      }
      if (cleanMessage) {
        payload.message = cleanMessage;
      }

      await setDoc(doc(db, 'enquiries', enquiryId), payload);

      setEnquirySuccess(
        enquiryType === 'Site Visit'
          ? `Your site visit request for ${cleanProject} (${configuration}) has been registered. Our Pune advisory team will confirm shortly.`
          : `Thank you, ${cleanName}. Your ${enquiryType.toLowerCase()} for ${cleanProject} (${configuration}) has been received.`
      );
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
      setPreferredDate('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `enquiries/${enquiryId}`);
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const whatsappHref = useMemo(() => {
    const rawDigits = (companySettings.whatsapp || '919687009288').replace(/[^0-9]/g, '');
    const normalized = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
    const text = encodeURIComponent(
      `Hello Atharv Buildcon Group, I am interested in ${interestedProject} (${configuration}) — ${enquiryType}.`
    );
    return `https://wa.me/${normalized}?text=${text}`;
  }, [companySettings.whatsapp, interestedProject, configuration, enquiryType]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#14171F] flex flex-col">
      {/* Top Bar Contract: 3 zones, single row, whitespace-nowrap */}
      <header className="sticky top-0 z-40 bg-[#081121]/95 backdrop-blur-md text-white border-b border-[#C8A258]/25">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A258]"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Atharv Buildcon Group Crest"
              referrerPolicy="no-referrer"
              className="w-8 h-8 object-cover border border-[#C8A258]/50 shrink-0"
            />
            <span className="font-display text-xl tracking-wide font-semibold text-white whitespace-nowrap shrink-0">
              Atharv Buildcon
            </span>
          </a>

          {/* Zone 2: 5 concise nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-white/80"
          >
            <a
              href="#projects"
              className="hover:text-[#DEC284] transition-colors whitespace-nowrap shrink-0"
            >
              Projects
            </a>
            <a
              href="#residences"
              className="hover:text-[#DEC284] transition-colors whitespace-nowrap shrink-0"
            >
              Residences
            </a>
            <a
              href="#legacy"
              className="hover:text-[#DEC284] transition-colors whitespace-nowrap shrink-0"
            >
              Legacy
            </a>
            <a
              href="#gallery"
              className="hover:text-[#DEC284] transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
            <a
              href="#contact"
              className="hover:text-[#DEC284] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => jumpToEnquiry({ type: 'Site Visit' })}
              className="px-4 py-2 bg-[#C8A258] text-[#081121] text-xs font-semibold tracking-wider uppercase hover:bg-[#DEC284] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Visit
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-white/85 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#081121] border-t border-white/10 px-6 py-4 flex flex-col gap-3 text-sm">
            {[
              { href: '#projects', label: 'Projects' },
              { href: '#residences', label: 'Residences' },
              { href: '#legacy', label: 'Legacy' },
              { href: '#gallery', label: 'Gallery' },
              { href: '#contact', label: 'Contact' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-white/85 hover:text-[#DEC284]"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* 1. HERO SECTION */}
        <section className="relative bg-[#081121] text-white overflow-hidden">
          <div className="relative min-h-[78vh] flex items-center">
            <ResilientImage
              src={HERO_TOWER_IMAGE_URL}
              alt="Atharv Buildcon Group luxury residential tower with twilight architectural lighting in Pune"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#081121]/92 via-[#081121]/70 to-[#081121]/30"
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-[1320px] mx-auto px-6 py-20 md:py-28 w-full">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#DEC284] mb-5">
                  Atharv Buildcon Group · Pune, Maharashtra
                </p>
                <h1 className="font-display text-[clamp(2.6rem,4.8vw,4.25rem)] leading-[1.06] font-semibold text-white text-balance mb-6">
                  Building Legacies. Elevating Lifestyles.
                </h1>
                <p className="text-base md:text-lg text-white/85 leading-relaxed max-w-xl mb-9">
                  Discover thoughtfully developed residences backed by over 25 years of real estate legacy in Pune.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#C8A258] text-[#081121] text-xs font-semibold uppercase tracking-wider hover:bg-[#DEC284] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore Our Projects</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#residences"
                    className="inline-flex items-center gap-2 px-7 py-3.5 border border-white/40 text-white text-xs font-semibold uppercase tracking-wider hover:border-[#DEC284] hover:text-[#DEC284] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Find Your Dream Home</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Editorial Proof Strip Below Hero */}
          <div className="bg-[#0B162B] border-t border-white/10">
            <div className="max-w-[1320px] mx-auto px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <p className="font-display text-2xl text-[#DEC284] tabular-nums">25+ Years</p>
                <p className="text-xs text-white/70 mt-0.5">Real Estate Legacy in Pune</p>
              </div>
              <div>
                <p className="font-display text-2xl text-[#DEC284] tabular-nums">2, 3 & 4 BHK</p>
                <p className="text-xs text-white/70 mt-0.5">Thoughtfully Developed Residences</p>
              </div>
              <div>
                <p className="font-display text-2xl text-[#DEC284]">Pune, India</p>
                <p className="text-xs text-white/70 mt-0.5">Pradhikaran & Hinjewadi Corridors</p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-display text-2xl text-[#DEC284]">Portal & Studio</p>
                  <p className="text-xs text-white/70 mt-0.5">Project Dashboard & SVG Layouts</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDashboardOpen(true)}
                  className="px-3.5 py-2 border border-[#C8A258]/50 text-[#DEC284] text-xs font-semibold hover:bg-[#C8A258] hover:text-[#081121] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {user ? 'Dashboard' : 'Portal'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. OUR PROJECTS */}
        <section id="projects" className="py-20 md:py-24 px-6 max-w-[1320px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#0B162B]/12 pb-8 mb-12">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#C8A258] font-semibold mb-2">
                Our Portfolio
              </p>
              <h2 className="font-display text-4xl md:text-5xl text-[#0B162B] text-balance">
                Landmark Residential Developments
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-1 p-1 bg-[#F1EDE5] border border-[#0B162B]/10"
                role="tablist"
                aria-label="Filter projects by status"
              >
                {(['All', 'Ongoing', 'Upcoming', 'Completed'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={projectFilter === tab}
                    onClick={() => setProjectFilter(tab)}
                    className={`px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      projectFilter === tab
                        ? 'bg-[#0B162B] text-white'
                        : 'text-[#14171F]/70 hover:text-[#0B162B]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setDashboardOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#0B162B]/20 text-xs font-semibold text-[#0B162B] hover:border-[#C8A258] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-[#C8A258]" />
                <span>Manage Projects</span>
              </button>
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="bg-white border border-[#0B162B]/12 p-12 text-center">
              <p className="font-display text-2xl text-[#0B162B] mb-2">
                No {projectFilter.toLowerCase()} developments listed right now
              </p>
              <p className="text-sm text-[#14171F]/70 mb-6">
                View all verified projects or publish a new development via the Project Management Dashboard.
              </p>
              <button
                type="button"
                onClick={() => setProjectFilter('All')}
                className="px-5 py-2.5 bg-[#0B162B] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="bg-white border border-[#0B162B]/12 flex flex-col overflow-hidden group"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0B162B]">
                    <ResilientImage
                      src={project.imageUrl}
                      alt={`${project.title} residential development in ${project.location}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#14171F]/65 mb-2">
                        <span className="font-semibold text-[#C8A258]">{project.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.location}</span>
                      </div>

                      <h3 className="font-display text-3xl text-[#0B162B] mb-2">
                        {project.title}
                      </h3>
                      <p className="text-sm font-medium text-[#0B162B]/85 mb-3">
                        {project.configurations.join(' · ')}
                      </p>
                      <p className="text-sm text-[#14171F]/75 leading-relaxed mb-4">
                        {project.highlights}
                      </p>
                      <p className="text-xs text-[#14171F]/65 border-t border-[#0B162B]/10 pt-3">
                        {project.availableApartments}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-6 mt-4">
                      <button
                        type="button"
                        onClick={() =>
                          jumpToEnquiry({
                            projectTitle: project.title,
                            config: project.configurations.some((c) => c.includes('4 BHK'))
                              ? '4 BHK'
                              : project.configurations.some((c) => c.includes('3 BHK'))
                                ? '3 BHK'
                                : '2 BHK',
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#0B162B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#162749] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Enquire Now</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C8A258]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="px-5 py-3 border border-[#0B162B]/20 text-[#0B162B] text-xs font-semibold uppercase tracking-wider hover:border-[#C8A258] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 3. FIND YOUR DREAM HOME */}
        <section id="residences" className="py-20 md:py-24 bg-[#F1EDE5] border-y border-[#0B162B]/10">
          <div className="max-w-[1320px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#C8A258] font-semibold mb-2">
                  Find Your Dream Home
                </p>
                <h2 className="font-display text-4xl md:text-5xl text-[#0B162B] text-balance">
                  Residences Tailored to Every Chapter
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openStudioForCategory('3 BHK')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B162B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#162749] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#C8A258]" />
                <span>Open Interactive Layer Studio</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {RESIDENCE_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white border border-[#0B162B]/12 flex flex-col overflow-hidden"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B162B]">
                    <ResilientImage
                      src={cat.imageUrl}
                      alt={cat.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#C8A258] font-semibold tracking-wide mb-1.5">
                        {cat.subtitle}
                      </p>
                      <h3 className="font-display text-2xl md:text-3xl text-[#0B162B] mb-3">
                        {cat.title}
                      </h3>
                      <p className="text-sm text-[#14171F]/75 leading-relaxed mb-5">
                        {cat.description}
                      </p>
                      <ul className="space-y-2 border-t border-[#0B162B]/10 pt-4 text-xs text-[#14171F]/80">
                        {cat.highlights.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <span className="text-[#C8A258] font-bold" aria-hidden="true">
                              —
                            </span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-6 mt-5 border-t border-[#0B162B]/10">
                      <button
                        type="button"
                        onClick={() => openStudioForCategory(cat.configKey)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#0B162B]/20 text-[#0B162B] text-xs font-semibold hover:border-[#C8A258] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#C8A258]" />
                        <span>Edit Layout</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpToEnquiry({ config: cat.configKey })}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#0B162B] text-white text-xs font-semibold hover:bg-[#162749] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Enquire {cat.configKey}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. OUR LEGACY */}
        <section id="legacy" className="bg-[#0B162B] text-white">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 px-6 py-20 md:py-24 lg:pr-14 flex flex-col justify-center">
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={BRAND_LOGO_URL}
                  alt="Atharv Buildcon Group Monogram"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-cover border border-[#C8A258]/50"
                />
                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-[#DEC284] font-semibold">
                    Our Legacy
                  </p>
                  <p className="text-xs text-white/70 mt-0.5">Pune, Maharashtra, India</p>
                </div>
              </div>

              <h2 className="font-display text-4xl md:text-5xl text-white leading-tight text-balance mb-6">
                25+ Years of Trust. A Future of Excellence.
              </h2>

              <p className="text-base text-white/80 leading-relaxed mb-5">
                For more than two and a half decades, Atharv Buildcon Group has shaped residential communities across Pune—delivering homes defined by structural precision, natural ventilation, and enduring neighborhood value.
              </p>
              <p className="text-sm text-white/75 leading-relaxed mb-8">
                From delivered residences such as Tulsi Vandan and Vision Eternity in Hinjewadi to flagship developments including Atlantis in Pradhikaran and Vivesta, every project reflects transparent dealings, architectural discipline, and unwavering dedication to homeowner satisfaction.
              </p>

              <div className="grid grid-cols-3 gap-6 border-t border-white/15 pt-8">
                <div>
                  <p className="font-display text-3xl text-[#DEC284] tabular-nums">25+</p>
                  <p className="text-xs text-white/70 mt-1">Years in Pune Real Estate</p>
                </div>
                <div>
                  <p className="font-display text-3xl text-[#DEC284]">AG</p>
                  <p className="text-xs text-white/70 mt-1">Atharv Buildcon Standard</p>
                </div>
                <div>
                  <p className="font-display text-3xl text-[#DEC284]">2–4 BHK</p>
                  <p className="text-xs text-white/70 mt-1">Apartments & Villaments</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[380px]">
              <ResilientImage
                src={LEGACY_DETAIL_IMAGE_URL}
                alt="Atharv Buildcon Group landscaped pergola sky lounge at sunset"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* 5. LIFESTYLE & AMENITIES */}
        <section id="amenities" className="py-20 md:py-24 px-6 max-w-[1320px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.2em] uppercase text-[#C8A258] font-semibold mb-2">
                Lifestyle & Amenities
              </p>
              <h2 className="font-display text-4xl md:text-5xl text-[#0B162B] text-balance mb-5">
                Designed Around Everyday Serenity
              </h2>
              <p className="text-sm text-[#14171F]/75 leading-relaxed mb-8">
                Across our active developments in Pune—including Vivesta and Atlantis in Indrayaninagar, Pradhikaran—amenities are curated for outdoor wellness, multi-generational leisure, and effortless daily convenience.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="aspect-[4/3] overflow-hidden border border-[#0B162B]/12">
                  <ResilientImage
                    src="/assets/aistudio/IMG_3208_525bfc74.jpeg"
                    alt="Vivesta landscaped rooftop terrace and pergola seating"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/3] overflow-hidden border border-[#0B162B]/12">
                  <ResilientImage
                    src="/assets/aistudio/IMG_2735_4be7192e.jpeg"
                    alt="Atlantis poolside lifestyle in Pradhikaran"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {VERIFIED_AMENITIES.map((amenity) => (
                <div
                  key={amenity.index}
                  className="bg-white border border-[#0B162B]/12 p-6"
                >
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="font-semibold text-[#C8A258] tabular-nums">
                      {amenity.index}.
                    </span>
                    <span className="text-[#14171F]/60">{amenity.project}</span>
                  </div>
                  <h3 className="font-display text-2xl text-[#0B162B] mb-2">
                    {amenity.title}
                  </h3>
                  <p className="text-xs text-[#14171F]/75 leading-relaxed">
                    {amenity.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. CINEMATIC GALLERY */}
        <section id="gallery" className="py-20 md:py-24 bg-[#F1EDE5] border-y border-[#0B162B]/10">
          <div className="max-w-[1320px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#C8A258] font-semibold mb-2">
                  Architectural Gallery
                </p>
                <h2 className="font-display text-4xl md:text-5xl text-[#0B162B]">
                  Towers, Interiors & Delivered Landmarks
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#0B162B]/10">
                {(['All', 'Towers', 'Interiors', 'Amenities', 'Completed'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setGalleryFilter(cat)}
                      className={`px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        galleryFilter === cat
                          ? 'bg-[#0B162B] text-white'
                          : 'text-[#14171F]/70 hover:text-[#0B162B]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left bg-white border border-[#0B162B]/12 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A258]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B162B]">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#C8A258] font-medium">
                      {item.category} · {item.subtitle}
                    </p>
                    <p className="font-display text-xl text-[#0B162B] mt-0.5">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PROPERTY ENQUIRY & SITE VISIT BOOKING */}
        <section id="enquiry" className="py-20 md:py-24 px-6 max-w-[1320px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.2em] uppercase text-[#C8A258] font-semibold mb-2">
                Property Enquiry
              </p>
              <h2 className="font-display text-4xl md:text-5xl text-[#0B162B] text-balance mb-5">
                Your Dream Home Begins Here.
              </h2>
              <p className="text-sm text-[#14171F]/75 leading-relaxed mb-8">
                Connect directly with Atharv Buildcon Group’s Pune residential advisory team to request floor plans, schedule a private site visit, or arrange a callback.
              </p>

              <div className="bg-[#0B162B] text-white p-7 space-y-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#C8A258] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Direct Developer Advisory</p>
                    <p className="text-xs text-white/75 mt-1">
                      Submit your enquiry directly to our verified Pune development team—zero intermediaries.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-[#C8A258] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">Guided Site Visits</p>
                    <p className="text-xs text-white/75 mt-1">
                      Book your preferred date and time slot to experience our sample residences and construction progress.
                    </p>
                  </div>
                </div>
                <div className="pt-2 border-t border-white/15 space-y-3">
                  <div className="flex items-center justify-between text-xs text-white/75">
                    <span>WhatsApp: +91 96870 09288</span>
                    <span>{companySettings.email}</span>
                  </div>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#C8A258] text-[#081121] text-xs font-semibold uppercase tracking-wider hover:bg-[#DEC284] transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#0B162B]/12 p-7 md:p-9">
              {/* Enquiry Type Segmented Selector */}
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {(['Enquiry', 'Site Visit', 'Callback'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setEnquiryType(mode)}
                    className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      enquiryType === mode
                        ? 'bg-[#0B162B] text-white'
                        : 'bg-[#F1EDE5] text-[#14171F]/75 hover:text-[#0B162B]'
                    }`}
                  >
                    {mode === 'Enquiry'
                      ? 'Property Enquiry'
                      : mode === 'Site Visit'
                        ? 'Book Site Visit'
                        : 'Request a Callback'}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmitEnquiry} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enq-name"
                      className="block text-xs font-semibold text-[#0B162B] mb-1.5"
                    >
                      Customer Name
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      required
                      maxLength={BLUEPRINT_LIMITS.CUSTOMER_NAME_MAX}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enq-phone"
                      className="block text-xs font-semibold text-[#0B162B] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      required
                      maxLength={BLUEPRINT_LIMITS.PHONE_MAX}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enq-email"
                      className="block text-xs font-semibold text-[#0B162B] mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      required
                      maxLength={BLUEPRINT_LIMITS.EMAIL_MAX}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enq-project"
                      className="block text-xs font-semibold text-[#0B162B] mb-1.5"
                    >
                      Interested Project
                    </label>
                    <select
                      id="enq-project"
                      value={interestedProject}
                      onChange={(e) => setInterestedProject(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.title}>
                          {p.title} ({p.location})
                        </option>
                      ))}
                      <option value="General Residence Enquiry">
                        General Residence Enquiry
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#0B162B] mb-1.5">
                    Preferred Residence Configuration
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(['2 BHK', '3 BHK', '4 BHK', '1 & 2 BHK'] as const).map((cfg) => (
                      <button
                        key={cfg}
                        type="button"
                        onClick={() => setConfiguration(cfg)}
                        className={`py-2.5 px-3 text-xs font-semibold border transition-colors cursor-pointer ${
                          configuration === cfg
                            ? 'bg-[#0B162B] text-white border-[#0B162B]'
                            : 'bg-[#FAF9F6] text-[#0B162B] border-[#0B162B]/20 hover:border-[#C8A258]'
                        }`}
                      >
                        {cfg}
                      </button>
                    ))}
                  </div>
                </div>

                {enquiryType === 'Site Visit' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enq-date"
                        className="block text-xs font-semibold text-[#0B162B] mb-1.5"
                      >
                        Preferred Visit Date
                      </label>
                      <input
                        id="enq-date"
                        type="date"
                        required
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enq-time"
                        className="block text-xs font-semibold text-[#0B162B] mb-1.5"
                      >
                        Preferred Time Slot
                      </label>
                      <select
                        id="enq-time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                      >
                        <option value="10:30 AM">10:30 AM</option>
                        <option value="11:00 AM">11:00 AM</option>
                        <option value="02:30 PM">02:30 PM</option>
                        <option value="04:30 PM">04:30 PM</option>
                        <option value="05:30 PM">05:30 PM</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="enq-message"
                    className="block text-xs font-semibold text-[#0B162B] mb-1.5"
                  >
                    Notes or Specific Questions (Optional)
                  </label>
                  <textarea
                    id="enq-message"
                    rows={3}
                    maxLength={BLUEPRINT_LIMITS.MESSAGE_MAX}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share preferred floor level, timeline, or callback convenience..."
                    className="w-full px-3.5 py-2.5 text-sm border border-[#0B162B]/20 bg-[#FAF9F6] focus:outline-none focus:border-[#C8A258]"
                  />
                </div>

                {enquiryError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                    {enquiryError}
                  </p>
                )}

                {enquirySuccess && (
                  <div className="flex items-start gap-2.5 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 p-3.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{enquirySuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingEnquiry}
                  className="w-full py-3.5 bg-[#0B162B] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#162749] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submittingEnquiry
                    ? 'Submitting...'
                    : enquiryType === 'Site Visit'
                      ? 'Confirm Site Visit Request'
                      : enquiryType === 'Callback'
                        ? 'Request a Callback'
                        : 'Submit Property Enquiry'}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* 8. CONTACT & LOCATION */}
        <section id="contact" className="py-20 md:py-24 bg-[#0B162B] text-white">
          <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#DEC284] font-semibold mb-2">
                  Contact Atharv Buildcon Group
                </p>
                <h2 className="font-display text-4xl text-white mb-4">
                  Pune Corporate & Project Office
                </h2>
                <p className="text-sm text-white/75 leading-relaxed mb-8">
                  Reach our residential development team directly for verified project brochures, site visit coordination, and buyer support.
                </p>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#C8A258] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-white">Office Address</p>
                      <p className="text-white/75">{companySettings.address}</p>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(companySettings.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#DEC284] hover:underline mt-0.5 inline-block"
                      >
                        View Atlantis on Google Maps
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#C8A258] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-white">Official Email</p>
                      <a
                        href={`mailto:${companySettings.email}`}
                        className="text-white/75 hover:text-[#DEC284] transition-colors"
                      >
                        {companySettings.email}
                      </a>
                    </div>
                  </div>
                  {companySettings.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-4 h-4 text-[#C8A258] shrink-0 mt-1" />
                      <div>
                        <p className="font-medium text-white">Phone & WhatsApp</p>
                        <a
                          href={`tel:${companySettings.phone}`}
                          className="text-white/75 hover:text-[#DEC284] transition-colors tabular-nums block"
                        >
                          {companySettings.phone}
                        </a>
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#DEC284] hover:underline mt-0.5 inline-block"
                        >
                          Chat on WhatsApp (9687009288)
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-3">
                {companySettings.instagramUrl && (
                  <a
                    href={companySettings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 border border-white/20 text-xs hover:border-[#C8A258] hover:text-[#DEC284] transition-colors"
                  >
                    Instagram
                  </a>
                )}
                {companySettings.linkedinUrl && (
                  <a
                    href={companySettings.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 border border-white/20 text-xs hover:border-[#C8A258] hover:text-[#DEC284] transition-colors"
                  >
                    LinkedIn
                  </a>
                )}
                {companySettings.facebookUrl && (
                  <a
                    href={companySettings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 border border-white/20 text-xs hover:border-[#C8A258] hover:text-[#DEC284] transition-colors"
                  >
                    Facebook
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setDashboardOpen(true)}
                  className="px-4 py-2 bg-[#C8A258] text-[#081121] text-xs font-semibold hover:bg-[#DEC284] transition-colors cursor-pointer"
                >
                  {authReady && user
                    ? isAdmin
                      ? 'Open Admin Dashboard'
                      : 'My Portal'
                    : 'Sign In / Manage Projects'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 min-h-[340px] border border-white/15 overflow-hidden bg-[#081121]">
              <iframe
                title={`Atharv Buildcon Group — ${companySettings.address}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(companySettings.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[340px] border-0"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#081121] text-white/70 border-t border-white/10 py-8 px-6">
        <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-white font-medium">
            © {new Date().getFullYear()} Atharv Buildcon Group · Atharvbuildcon.com · Pune, Maharashtra
          </p>
          <div className="flex items-center gap-6">
            <a href="#projects" className="hover:text-[#DEC284] transition-colors">
              Projects
            </a>
            <a href="#residences" className="hover:text-[#DEC284] transition-colors">
              Residences
            </a>
            <button
              type="button"
              onClick={() => openStudioForCategory('3 BHK')}
              className="hover:text-[#DEC284] transition-colors cursor-pointer"
            >
              Layer Studio
            </button>
            <button
              type="button"
              onClick={() => setDashboardOpen(true)}
              className="hover:text-[#DEC284] transition-colors cursor-pointer"
            >
              Management Portal
            </button>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal for Gallery */}
      {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-[#081121]/92 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
        >
          <div className="max-w-5xl w-full bg-[#0B162B] border border-[#C8A258]/40 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <div>
                <p className="text-xs text-[#DEC284]">
                  {filteredGallery[lightboxIndex].category} ·{' '}
                  {filteredGallery[lightboxIndex].subtitle}
                </p>
                <p className="font-display text-xl">
                  {filteredGallery[lightboxIndex].title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery viewer"
                className="p-2 text-white/75 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative bg-[#081121] flex items-center justify-center max-h-[72vh] overflow-hidden">
              <ResilientImage
                src={filteredGallery[lightboxIndex].imageUrl}
                alt={filteredGallery[lightboxIndex].title}
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
            <div className="flex items-center justify-between px-5 py-3 border-t border-white/10 text-xs text-white/80">
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null
                      ? 0
                      : (prev - 1 + filteredGallery.length) % filteredGallery.length
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 hover:text-[#DEC284] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <span className="tabular-nums">
                {lightboxIndex + 1} / {filteredGallery.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null ? 0 : (prev + 1) % filteredGallery.length
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 hover:text-[#DEC284] cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onEnquire={(proj) =>
          jumpToEnquiry({
            projectTitle: proj.title,
            config: proj.configurations.some((c) => c.includes('4 BHK'))
              ? '4 BHK'
              : proj.configurations.some((c) => c.includes('3 BHK'))
                ? '3 BHK'
                : '2 BHK',
          })
        }
      />

      <LayerStudioModal
        isOpen={studioOpen}
        initialCategory={studioCategory}
        user={user}
        onRequireSignIn={handleSignIn}
        onClose={() => setStudioOpen(false)}
      />

      <ManagementDashboard
        isOpen={dashboardOpen}
        user={user}
        isAdmin={isAdmin}
        projects={projects}
        companySettings={companySettings}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onProjectsUpdated={loadProjects}
        onSettingsUpdated={(next) => setCompanySettings(next)}
        onClose={() => setDashboardOpen(false)}
      />
    </div>
  );
}
