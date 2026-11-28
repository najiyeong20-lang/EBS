
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider
} from
  "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore
} from
  "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// 1. Firebase 프로젝트 설정
const firebaseConfig = {
  apiKey: "AIzaSyACEcu_giA6IgDsijhU23jpjDg8P2MrrCs",
  authDomain: "my-ebs-journal.firebaseapp.com",
  projectId: "my-ebs-journal",
  storageBucket: "my-ebs-journal.firebasestorage.app",
  messagingSenderId: "607128839206",
  appId: "1:607128839206:web:9704eb474e5328107e32e7",
  measurementId: "G-Y8QJLC9DCR"
};

// 2. Firebase 초기화
const app = initializeApp(firebaseConfig);

// 3. 로그인 기능
const auth = getAuth(app);

// Google 로그인 제공자
const googleProvider = new GoogleAuthProvider();

// 4. 데이터베이스 연결
const db = getFirestore(app);

// 다른 JS 파일에서 사용할 수 있도록 내보내기
export {
  app,
  auth,
  googleProvider,
  db
};
