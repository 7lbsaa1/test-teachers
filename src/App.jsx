import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Sun, Moon, Search, ExternalLink, ChevronRight, ChevronLeft } from 'lucide-react';
import headerLogo from './assets/7lbsaa.webp';
import footerLogo from './assets/toplogo1.webp';
import { FacebookIcon, TiktokIcon, PinterestIcon, XIcon } from './socialIcons';
import { useTeachers } from './useTeachers';
import { assetUrl, FALLBACK_AVATAR } from './assetUrl';

// صفحة الأدمن بتتحمل عند الطلب بس (lazy) عشان متايدش حجم التحميل على الزوار العاديين
const Admin = React.lazy(() => import('./Admin'));
import NotFound from './NotFound';

const PAGE_SIZE = 12;
// مسار الأدمن السري (مفيش أي لينك ليه في الموقع). بيتفتح بالمسار الكامل بالظبط.
const ADMIN_PATH = '/admin-najsdnskadnaq7lbsaa.teachers.secretid=14.html';
const ADMIN_PATH_CLEAN = ADMIN_PATH.replace(/\.html$/, '');
const currentPath = () => {
  let p = window.location.pathname;
  try { p = decodeURIComponent(p); } catch (e) { /* مسار غير صالح، نسيبه زي ما هو */ }
  return p;
};
const isAdminPath = (p) => p === ADMIN_PATH || p === ADMIN_PATH_CLEAN;
const isHomePath = (p) => p === '/' || p === '/index.html' || p === '/index';
const HOME_URL = 'https://7lbsaa1.github.io/7lbsaa/';
const FOOTER_LINKS = [
  { label: 'الصفحة الرئيسية', href: HOME_URL },
  { label: 'تواصل معنا', href: 'https://7lbsaa1.github.io/7lbsaa.contact-us/' },
  { label: 'منصة زيادة جودة الصور', href: HOME_URL },
  { label: 'منصة التمبلتات والميمز', href: 'https://memes-7lbsaa.vercel.app/' },
];
const SOCIALS = [
  { label: 'فيسبوك', href: 'https://www.facebook.com/profile.php?id=61584178882412&locale=ar_AR', Icon: FacebookIcon },
  { label: 'تيك توك', href: 'https://www.tiktok.com/@7lbsaa1', Icon: TiktokIcon },
  { label: 'بنترست', href: 'https://www.pinterest.com/7lbsaa1/', Icon: PinterestIcon },
  { label: 'إكس', href: 'https://x.com/7lbsaa1', Icon: XIcon },
];

// يرجّع أرقام الصفحات مع نقط (…) لو العدد كبير
function pageList(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current, current - 1, current + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((x, y) => x - y);
  const out = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push('…' + n);
    out.push(n);
  });
  return out;
}

function App() {
  // المدرسين بقوا لايف من Firebase، مع رجوع تلقائي للنسخة المحلية لو القاعدة فاضية
  const { teachers } = useTeachers();
  const [filteredTeachers, setFilteredTeachers] = useState(teachers);
  const [path] = useState(currentPath());
  const [activeSubject, setActiveSubject] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const [page, setPage] = useState(1);
  const gridTopRef = useRef(null);

  const headerRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const filterRef = useRef(null);

  // أنيميشن GSAP لدخول عناصر الـ Landing Page بنعومة
  useEffect(() => {
    if (!headerRef.current) return; // بنكون في صفحة الأدمن، مفيش هيدر هنا
    const tl = gsap.timeline();
    tl.fromTo(headerRef.current, { y: -50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' })
      .fromTo(titleRef.current, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }, '-=0.3')
      .fromTo(subtitleRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, '-=0.2')
      .fromTo(filterRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.1');
  }, []);

  useEffect(() => {
    const body = document.body;
    if (darkMode) {
      body.classList.remove('light-mode');
    } else {
      body.classList.add('light-mode');
    }
  }, [darkMode]);

  useEffect(() => {
    let result = teachers;
    if (activeSubject !== 'all') {
      result = result.filter(t => t.subject === activeSubject);
    }
    if (searchQuery.trim() !== '') {
      result = result.filter(t => 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.subject.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredTeachers(result);
    setPage(1);
  }, [activeSubject, searchQuery, teachers]);

  const totalPages = Math.max(1, Math.ceil(filteredTeachers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageTeachers = filteredTeachers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const goToPage = (n) => {
    setPage(n);
    gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // دالة سحرية لحساب حركة الماوس وعمل تأثير الـ 3D Tilt والـ Spotlight الإضاءة المتحركة
  const handleMouseMove = (e, id) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; 
    const y = e.clientY - rect.top; 

    // تحديث مكان الإضاءة النيون جوة الكارت
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);

    // حساب زوايا الميل الـ 3D
    const rotateX = ((y - rect.height / 2) / rect.height) * -15; // زاوية الميل الرأسي
    const rotateY = ((x - rect.width / 2) / rect.width) * 15;   // زاوية الميل الأفقي

    gsap.to(card, {
      rotateX: rotateX,
      rotateY: rotateY,
      transformPerspective: 1000,
      duration: 0.3,
      ease: "power2.out"
    });
  };

  // إرجاع الكارت لوضعه الطبيعي عند خروج الماوس
  const handleMouseLeave = (e) => {
    const card = e.currentTarget;
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.5,
      ease: "power2.out"
    });
  };

  // أي مسار مش موجود: صفحة 404 بتصميم الموقع (مش صفحة خطأ Vercel)
  if (!isAdminPath(path) && !isHomePath(path)) {
    return <NotFound />;
  }

  // صفحة الأدمن: بالمسار السري بس، مش ظاهرة لأي زائر
  if (isAdminPath(path)) {
    return (
      <React.Suspense
        fallback={
          <div style={{ color: '#e7ecf5', textAlign: 'center', marginTop: '40vh' }}>
            جاري التحميل…
          </div>
        }
      >
        <Admin />
      </React.Suspense>
    );
  }

  const filterCategories = [
    { id: 'all', label: 'الكل' },
    { id: 'كيمياء', label: 'كيمياء' },
    { id: 'أحياء', label: 'أحياء' },
    { id: 'فيزياء', label: 'فيزياء' },
    { id: 'عربي', label: 'عربي' },
    { id: 'إنجليزي', label: 'إنجليزي' },
    { id: 'رياضيات', label: 'رياضيات' },
    { id: 'جغرافيا', label: 'جغرافيا' },
    { id: 'تاريخ', label: 'تاريخ' },
    { id: 'فلسفة', label: 'فلسفة' }
  ];

  return (
    <div dir="rtl" className="container-app">
      <div className="bg-glow blob-1"></div>
      <div className="bg-glow blob-2"></div>

      {/* الـ Navbar */}
      <nav ref={headerRef} className="glass-nav">
        <div className="nav-brand">
          <div className="logo-wrapper">
            <img className="logo-img" src={headerLogo} alt="شعار منصة حلبسة" width="44" height="44" />
            <h1>منصة حلبسة</h1>
          </div>
          <span className="sub-brand">بوابتك الذكية لمنصات الثانوية العامة</span>
        </div>

        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text"
            aria-label="ابحث عن أستاذك المفضل"
            placeholder="ابحث عن أستاذك المفضل..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button
          className="theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
          aria-label={darkMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
          aria-pressed={!darkMode}
        >
          {darkMode ? <Sun size={20} className="sun" /> : <Moon size={20} className="moon" />}
        </button>
      </nav>

      {/* الـ Hero Section */}
      <header className="hero-section">
        <h2 ref={titleRef} className="main-title">
          مدرسي <span className="neon-text">الثانوية العامة</span> في شاشة واحدة
        </h2>
        <p ref={subtitleRef} className="main-subtitle">
          تصفح أرشيف المنصات التعليمية الرسمية لأكبر نخبة من معلمي مصر، واختصر طريقك نحو التفوق بضغطة زر.
        </p>
      </header>

      {/* الفلاتر */}
      <div ref={filterRef} className="filters-wrapper">
        {filterCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveSubject(cat.id)}
            className={`premium-filter-btn ${activeSubject === cat.id ? 'active' : ''}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* شبكة الكروت المتفاعلة بالـ 3D Effect مثل الفيديو */}
      <main ref={gridTopRef} className="grid-anchor">
        <motion.div layout className="teachers-grid">
          <AnimatePresence mode="popLayout">
            {pageTeachers.map((teacher, index) => (
              <motion.a
                layout
                initial={{ opacity: 0, y: 40, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ duration: 0.5, delay: index * 0.03, ease: [0.23, 1, 0.32, 1] }}
                key={teacher.key ?? teacher.id}
                href={teacher.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="premium-card dynamic-glow-card"
                onMouseMove={(e) => handleMouseMove(e, teacher.key ?? teacher.id)}
                onMouseLeave={handleMouseLeave}
              >
                {/* طبقة الإضاءة النيون الخلفية المتفاعلة مع الماوس */}
                <div className="spotlight-glow"></div>

                <div className="card-top">
                  <div className="card-img-container">
                    <img
                      src={assetUrl(teacher.image)}
                      alt={teacher.name}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_AVATAR;
                      }}
                    />
                    <div className="card-overlay"></div>
                    <span className="premium-badge">{teacher.badge}</span>
                  </div>
                  <div className="card-info">
                    <h3>{teacher.name}</h3>
                    <p>مدرس أول مادة {teacher.subject}</p>
                  </div>
                </div>
                <div className="card-action-btn">
                  <span>دخول المنصة الرسمية</span>
                  <ExternalLink size={14} />
                </div>
              </motion.a>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredTeachers.length === 0 && (
          <div className="no-results">نأسف، لم نجد أي مدرس يطابق هذا البحث حالياً.</div>
        )}

        {totalPages > 1 && (
          <nav className="pagination" aria-label="صفحات المدرسين">
            <button
              className="page-btn page-arrow"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="الصفحة السابقة"
            >
              <ChevronRight size={18} />
            </button>
            {pageList(currentPage, totalPages).map((n) =>
              typeof n === 'string' ? (
                <span key={n} className="page-dots" aria-hidden="true">…</span>
              ) : (
                <button
                  key={n}
                  className={`page-btn ${n === currentPage ? 'active' : ''}`}
                  onClick={() => goToPage(n)}
                  aria-label={`الصفحة ${n}`}
                  aria-current={n === currentPage ? 'page' : undefined}
                >
                  {n}
                </button>
              )
            )}
            <button
              className="page-btn page-arrow"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="الصفحة التالية"
            >
              <ChevronLeft size={18} />
            </button>
          </nav>
        )}
      </main>

      <footer className="premium-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img className="footer-logo" src={footerLogo} alt="منصة حلبسة" loading="lazy" />
            <p>بوابتك الذكية لمنصات الثانوية العامة، كل مدرسيك في مكان واحد.</p>
          </div>

          <nav className="footer-col" aria-label="روابط المنصة">
            <h4>روابط المنصة</h4>
            <ul>
              {FOOTER_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer-col">
            <h4>تابعنا</h4>
            <div className="social-row">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a key={label} className="social-btn" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          جميع الحقوق محفوظة منصة <a href={HOME_URL}>حلبسة</a> © 2026
        </div>
      </footer>
    </div>
  );
}

export default App;
