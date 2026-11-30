// باك إند Realtime Database (الافتراضي)
import { ref, onValue, set, update, remove, push } from "firebase/database";
import { app, rtdb } from "../firebase";

// اشتراك لحظي في قائمة المدرسين: أي تعديل من الأدمن يظهر فوراً عند كل الزوار
export function subscribeTeachers(onData, onError) {
  return onValue(
    ref(rtdb, "teachers"),
    (snapshot) => {
      const val = snapshot.val();
      if (!val) {
        onData([]);
        return;
      }
      const list = Object.entries(val).map(([key, t]) => ({ key, ...t }));
      list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      onData(list);
    },
    (err) => onError && onError(err)
  );
}

export function addTeacher(data) {
  return set(push(ref(rtdb, "teachers")), data);
}

export function updateTeacher(key, data) {
  return update(ref(rtdb, `teachers/${key}`), data);
}

export function deleteTeacher(key) {
  return remove(ref(rtdb, `teachers/${key}`));
}

// دوال الأدمن بتحمّل مكتبة تسجيل الدخول (firebase/auth) عند الحاجة بس،
// عشان الزائر العادي على الصفحة الرئيسية ما يحمّلش كود تسجيل الدخول خالص.
export async function adminSignIn(email, password) {
  const { getAuth, signInWithEmailAndPassword } = await import("firebase/auth");
  return signInWithEmailAndPassword(getAuth(app), email, password);
}

export async function adminSignOut() {
  const { getAuth, signOut } = await import("firebase/auth");
  return signOut(getAuth(app));
}

export function onAdminChange(callback) {
  let unsubscribe = () => {};
  let cancelled = false;
  import("firebase/auth").then(({ getAuth, onAuthStateChanged }) => {
    if (cancelled) return;
    unsubscribe = onAuthStateChanged(getAuth(app), callback);
  });
  return () => {
    cancelled = true;
    unsubscribe();
  };
}
