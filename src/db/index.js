// مفتاح اختيار قاعدة البيانات:
// Realtime Database (الافتراضي) أو Cloud Firestore.
// عشان تنقل على Firestore: بدّل "./rtdb" بـ "./firestore" في السطر اللي تحت،
// وفعّل Firestore من الكونسول وحط القواعد بتاعته من firebase/firestore.rules
export * from "./rtdb";
