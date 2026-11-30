// إعداد Firebase - كونفيج الويب ده public بطبيعته وده آمن،
// لأن الحماية جاية من Authentication + قواعد قاعدة البيانات، مش من إخفاء الكونفيج.
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAkuhbq7XTNi0RuQpJzRIdzG9xPJ3N4eio",
  authDomain: "test-teachers-38ecc.firebaseapp.com",
  databaseURL: "https://test-teachers-38ecc-default-rtdb.firebaseio.com",
  projectId: "test-teachers-38ecc",
  storageBucket: "test-teachers-38ecc.firebasestorage.app",
  messagingSenderId: "449215709250",
  appId: "1:449215709250:web:dc98bf97b597021b07addb",
  measurementId: "G-9N00PYW30L"
};

export const app = initializeApp(firebaseConfig);
export const rtdb = getDatabase(app);

// ملحوظة: Auth و Firestore مش بيتحملوا في الصفحة الرئيسية خالص (عشان سرعة الزوار) -
// Auth بيشتغل جوه صفحة الأدمن بس، و Firestore جوه نسخة الفايرستور الاختيارية.

// Analytics بتشتغل في المتصفح بس، وأي فشل فيها مش بيوقف الموقع
isSupported()
  .then((ok) => {
    if (ok) getAnalytics(app);
  })
  .catch(() => {});
