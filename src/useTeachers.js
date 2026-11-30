import { useState, useEffect } from "react";
import { subscribeTeachers } from "./db";
import localTeachers from "./teachers.json";

// بيقرأ المدرسين لايف من Firebase، وبيرجع تلقائياً للنسخة المحلية
// teachers.json لو قاعدة البيانات لسه فاضية أو في مشكلة في الاتصال،
// عشان الموقع يفضل شغال في كل الحالات.
export function useTeachers() {
  const [teachers, setTeachers] = useState(() =>
    localTeachers.map((t, i) => ({ key: String(t.id ?? i), order: i + 1, ...t }))
  );
  const [source, setSource] = useState("local");

  useEffect(() => {
    const unsubscribe = subscribeTeachers(
      (list) => {
        if (list.length > 0) {
          setTeachers(list);
          setSource("firebase");
        }
      },
      () => setSource("local")
    );
    return unsubscribe;
  }, []);

  return { teachers, source };
}
