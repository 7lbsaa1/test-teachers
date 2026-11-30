import React, { useEffect, useState } from "react";
import {
  subscribeTeachers,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  adminSignIn,
  adminSignOut,
  onAdminChange,
} from "./db";
import { assetUrl, FALLBACK_AVATAR } from "./assetUrl";
import { compressImage, dataUrlBytes, formatBytes } from "./imageUpload";
import "./admin.css";

const SUBJECTS = [
  "كيمياء",
  "أحياء",
  "فيزياء",
  "عربي",
  "إنجليزي",
  "رياضيات",
  "جغرافيا",
  "تاريخ",
  "فلسفة",
];

const SUBJECT_BADGES = {
  كيمياء: "🧪 كيمياء",
  أحياء: "🧬 أحياء",
  فيزياء: "⚡ فيزياء",
  عربي: "📚 عربي",
  إنجليزي: "🌍 إنجليزي",
  رياضيات: "➗ رياضيات",
  جغرافيا: "🗺️ جغرافيا",
  تاريخ: "🏛️ تاريخ",
  فلسفة: "💭 فلسفة",
};

const EMPTY_FORM = {
  name: "",
  subject: "كيمياء",
  badge: SUBJECT_BADGES["كيمياء"],
  url: "",
  image: "",
  order: 99,
};

export default function Admin() {
  // صفحة الأدمن مش لازم تظهر في نتايج البحث
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex, nofollow";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  const [user, setUser] = useState(undefined); // undefined = لسه بيتحقق
  const [teachers, setTeachers] = useState([]);
  const [dbError, setDbError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingKey, setEditingKey] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [uploadInfo, setUploadInfo] = useState("");
  const [compressing, setCompressing] = useState(false);

  // الصورة ممكن تكون رابط أو صورة مرفوعة من الجهاز (Base64)
  const isUploaded =
    typeof form.image === "string" && form.image.startsWith("data:");

  useEffect(() => onAdminChange(setUser), []);

  useEffect(() => {
    if (!user) return undefined;
    return subscribeTeachers(setTeachers, (err) =>
      setDbError(err?.message || String(err))
    );
  }, [user]);

  async function handleLogin(e) {
    e.preventDefault();
    setBusy(true);
    setLoginError("");
    try {
      await adminSignIn(email.trim(), password);
    } catch {
      setLoginError("بيانات الدخول غير صحيحة، أو حساب الأدمن لسه ما اتعملش في Firebase.");
    }
    setBusy(false);
  }

  function handleSubjectChange(value) {
    setForm((f) => ({
      ...f,
      subject: value,
      // لو الشارة لسه على الافتراضي بتاع مادة تانية، حدّثها مع المادة
      badge: Object.values(SUBJECT_BADGES).includes(f.badge)
        ? SUBJECT_BADGES[value]
        : f.badge,
    }));
  }

  // اختيار صورة من الجهاز: ضغط وتصغير في المتصفح ثم تحويلها Base64
  async function handleImagePick(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = ""; // يسمح باختيار نفس الصورة تاني لو احتاج
    if (!file) return;
    setCompressing(true);
    setUploadInfo("");
    try {
      const result = await compressImage(file, { maxSize: 720, quality: 0.82 });
      setForm((f) => ({ ...f, image: result.dataUrl }));
      setUploadInfo(
        "تم ضغط الصورة: " +
          result.width +
          "×" +
          result.height +
          " بكسل، " +
          formatBytes(result.bytes) +
          " — جاهزة للحفظ في Firebase."
      );
    } catch (err) {
      setUploadInfo("فشل تجهيز الصورة: " + (err?.message || err));
    }
    setCompressing(false);
  }

  function startEdit(t) {
    setEditingKey(t.key);
    setUploadInfo("");
    setForm({
      name: t.name || "",
      subject: t.subject || "كيمياء",
      badge: t.badge || "",
      url: t.url || "",
      image: t.image || "",
      order: t.order ?? 99,
    });
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingKey(null);
    setForm(EMPTY_FORM);
    setUploadInfo("");
  }

  async function handleSave(e) {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    const data = { ...form, order: Number(form.order) || 99 };
    try {
      if (editingKey) {
        await updateTeacher(editingKey, data);
        setNotice("تم تحديث المدرس ✅");
      } else {
        await addTeacher(data);
        setNotice("تمت إضافة المدرس ✅");
      }
      resetForm();
    } catch (err) {
      setNotice("فشل الحفظ: " + (err?.message || err));
    }
    setBusy(false);
  }

  async function handleDelete(t) {
    if (!window.confirm(`متأكد إنك عايز تحذف "${t.name}"؟`)) return;
    setNotice("");
    try {
      await deleteTeacher(t.key);
      if (editingKey === t.key) resetForm();
      setNotice("تم الحذف 🗑️");
    } catch (err) {
      setNotice("فشل الحذف: " + (err?.message || err));
    }
  }

  if (user === undefined) {
    return (
      <div dir="rtl" className="admin-page">
        <p className="admin-loading">جاري التحقق…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div dir="rtl" className="admin-page">
        <form className="admin-card admin-login" onSubmit={handleLogin}>
          <h1>دخول الأدمن</h1>
          <p className="admin-hint">الصفحة دي لصاحب الموقع بس.</p>
          <label>
            الإيميل
            <input
              type="email"
              dir="ltr"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </label>
          <label>
            الباسورد
            <input
              type="password"
              dir="ltr"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <button type="submit" disabled={busy}>
            {busy ? "جاري الدخول…" : "دخول"}
          </button>
          <a className="admin-back" href="#/">
            ← رجوع للموقع
          </a>
        </form>
      </div>
    );
  }

  return (
    <div dir="rtl" className="admin-page">
      <header className="admin-header">
        <h1>لوحة تحكم المدرسين</h1>
        <div className="admin-header-actions">
          <span className="admin-user" dir="ltr">{user.email}</span>
          <a className="admin-back" href="#/">
            الموقع
          </a>
          <button type="button" className="admin-logout" onClick={adminSignOut}>
            خروج
          </button>
        </div>
      </header>

      {dbError && (
        <p className="admin-error">
          مشكلة في قراءة قاعدة البيانات: {dbError} — راجع خطوات التفعيل في
          README-FIREBASE.md
        </p>
      )}

      <form className="admin-card" onSubmit={handleSave}>
        <h2>{editingKey ? "تعديل مدرس" : "إضافة مدرس جديد"}</h2>
        <div className="admin-grid">
          <label>
            الاسم
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            المادة
            <select
              value={form.subject}
              onChange={(e) => handleSubjectChange(e.target.value)}
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>
            الشارة (Badge)
            <input
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
            />
          </label>
          <label>
            الترتيب
            <input
              type="number"
              dir="ltr"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
            />
          </label>
          <label className="admin-span-2">
            رابط المنصة
            <input
              type="url"
              dir="ltr"
              required
              placeholder="https://..."
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
            />
          </label>
          <label className="admin-span-2">
            رابط الصورة (اختياري)
            <input
              type="text"
              dir="ltr"
              placeholder="https://... أو /images/... — أو ارفع صورة من جهازك تحت"
              value={isUploaded ? "" : form.image}
              onChange={(e) => {
                setUploadInfo("");
                setForm({ ...form, image: e.target.value });
              }}
            />
          </label>

          <div className="admin-span-2 admin-upload">
            <span className="admin-upload-title">أو ارفع صورة من جهازك</span>
            <div className="admin-upload-row">
              <label className="admin-upload-btn">
                {compressing ? "جاري ضغط الصورة…" : "اختار صورة"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImagePick}
                  disabled={compressing}
                />
              </label>
              {form.image && (
                <button
                  type="button"
                  className="admin-cancel"
                  onClick={() => {
                    setForm({ ...form, image: "" });
                    setUploadInfo("");
                  }}
                >
                  مسح الصورة
                </button>
              )}
            </div>
            <p className="admin-hint">
              الصورة بتتصغر وتتضغط في المتصفح، بتتحول Base64، وبتتحفظ في Firebase
              مع بيانات المدرس وبتظهر في الموقع فورًا.
            </p>
            {uploadInfo && <p className="admin-notice">{uploadInfo}</p>}
          </div>
        </div>
        {form.image && (
          <div className="admin-preview-box">
            <img
              className="admin-preview"
              src={assetUrl(form.image)}
              alt="معاينة"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_AVATAR;
              }}
            />
            <span className="admin-preview-meta">
              {isUploaded
                ? "مرفوعة من الجهاز (Base64) — " + formatBytes(dataUrlBytes(form.image))
                : "من رابط"}
            </span>
          </div>
        )}
        <div className="admin-form-actions">
          <button type="submit" disabled={busy}>
            {busy ? "جاري الحفظ…" : editingKey ? "حفظ التعديل" : "إضافة"}
          </button>
          {editingKey && (
            <button type="button" className="admin-cancel" onClick={resetForm}>
              إلغاء التعديل
            </button>
          )}
        </div>
        {notice && <p className="admin-notice">{notice}</p>}
      </form>

      <section className="admin-card">
        <h2>المدرسين ({teachers.length})</h2>
        {teachers.length === 0 && !dbError && (
          <p className="admin-hint">
            قاعدة البيانات فاضية. استورد ملف firebase/seed-teachers.json من
            الكونسول، أو ضيف أول مدرس من الفورم اللي فوق.
          </p>
        )}
        <ul className="admin-list">
          {teachers.map((t) => (
            <li key={t.key} className="admin-row">
              <img
                src={assetUrl(t.image)}
                alt=""
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_AVATAR;
                }}
              />
              <div className="admin-row-info">
                <strong>{t.name}</strong>
                <span>
                  {t.subject} • ترتيب {t.order ?? "—"}
                </span>
              </div>
              <div className="admin-row-actions">
                <button type="button" onClick={() => startEdit(t)}>
                  تعديل
                </button>
                <button
                  type="button"
                  className="admin-delete"
                  onClick={() => handleDelete(t)}
                >
                  حذف
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
