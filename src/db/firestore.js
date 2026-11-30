// باك إند Cloud Firestore (اختياري - نفس الـ API بتاع rtdb.js)
// عشان تستخدمه بدل Realtime Database: غيّر السطر جوه src/db/index.js من "./rtdb" لـ "./firestore"
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { app } from "../firebase";

const firestore = getFirestore(app);
const auth = getAuth(app);

const teachersCol = () => collection(firestore, "teachers");

export function subscribeTeachers(onData, onError) {
  return onSnapshot(
    query(teachersCol(), orderBy("order")),
    (snap) => {
      onData(snap.docs.map((d) => ({ key: d.id, ...d.data() })));
    },
    (err) => onError && onError(err)
  );
}

export function addTeacher(data) {
  return addDoc(teachersCol(), data);
}

export function updateTeacher(key, data) {
  return updateDoc(doc(firestore, "teachers", key), data);
}

export function deleteTeacher(key) {
  return deleteDoc(doc(firestore, "teachers", key));
}

export function adminSignIn(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function adminSignOut() {
  return signOut(auth);
}

export function onAdminChange(callback) {
  return onAuthStateChanged(auth, callback);
}
