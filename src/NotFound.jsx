import React, { useEffect } from "react";
import logo from "./assets/7lbsaa.webp";

export default function NotFound() {
  useEffect(() => {
    document.title = "مافيش صفحة بالاسم ده | منصة حلبسة";
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  return (
    <main className="nf-wrap">
      <div className="nf-card">
        <img className="nf-logo" src={logo} alt="منصة حلبسة" width="84" height="84" />
        <div className="nf-code">404</div>
        <h1>مافيش صفحة بالاسم ده</h1>
        <p>الرابط اللي كتبته مش موجود أو اتغير. ارجع للرئيسية وكمّل بحثك عن مدرسك.</p>
        <a className="nf-btn" href="/">الرجوع للصفحة الرئيسية</a>
      </div>
    </main>
  );
}
