
import {
  auth,
  googleProvider,
  db
} from "./firebase.js";

import {
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// HTML 요소
const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");
const loginStatus = document.getElementById("loginStatus");

const writeArea = document.getElementById("writeArea");
const myRecords = document.getElementById("myRecords");
const journalForm = document.getElementById("journalForm");

const publicRecords = document.getElementById("publicRecords");
const myRecordList = document.getElementById("myRecordList");
const formMessage = document.getElementById("formMessage");

let currentUser = null;

// Google 로그인
loginButton.addEventListener("click", async () => {
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    alert("로그인 실패: " + error.message);
  }
});

// 로그아웃
logoutButton.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert("로그아웃 실패: " + error.message);
  }
});

// 로그인 상태 확인
onAuthStateChanged(auth, async (user) => {
  currentUser = user;

  if (user) {
    loginStatus.textContent =
      `${user.displayName || "사용자"}님, 환영합니다.`;

    loginButton.hidden = true;
    logoutButton.hidden = false;
    writeArea.hidden = false;
    myRecords.hidden = false;

    await loadMyRecords();

  } else {
    loginStatus.textContent = "로그인이 필요합니다.";

    loginButton.hidden = false;
    logoutButton.hidden = true;
    writeArea.hidden = true;
    myRecords.hidden = true;

    myRecordList.replaceChildren();
  }

  await loadPublicRecords();
});

// 기록 저장
journalForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    alert("로그인이 필요합니다.");
    return;
  }

  const category =
    document.getElementById("category").value;

  const title =
    document.getElementById("title").value.trim();

  const content =
    document.getElementById("content").value.trim();

  const isPublic =
    document.getElementById("isPublic").value === "true";

  if (!title || !content) {
    alert("제목과 내용을 입력해 주세요.");
    return;
  }

  try {
    await addDoc(collection(db, "journals"), {
      ownerId: currentUser.uid,
      nickname: currentUser.displayName || "익명",
      category,
      title,
      content,
      isPublic,
      date: new Date().toLocaleDateString("sv-SE"),
      createdAt: serverTimestamp()
    });

    journalForm.reset();

    formMessage.textContent = "기록이 안전하게 저장되었습니다.";

    await loadMyRecords();
    await loadPublicRecords();

  } catch (error) {
    console.error(error);
    formMessage.textContent =
      "저장 실패: " + error.message;
  }
});

// 공개 기록 불러오기
async function loadPublicRecords() {
  publicRecords.textContent = "공개 기록을 불러오는 중입니다.";

  try {
    const q = query(
      collection(db, "journals"),
      where("isPublic", "==", true)
    );

    const snapshot = await getDocs(q);

    const records = snapshot.docs
      .map(item => ({
        id: item.id,
        ...item.data()
      }))
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    publicRecords.replaceChildren();

    if (records.length === 0) {
      publicRecords.textContent =
        "아직 공개된 기록이 없습니다.";
      return;
    }

    records.forEach(record => {
      const card = document.createElement("article");
      card.className = "record-card";

      const meta = document.createElement("div");
      meta.className = "record-meta";
      meta.textContent =
        `${record.category} · ${record.date || ""}`;

      const title = document.createElement("h3");
      title.textContent = record.title;

      const author = document.createElement("div");
      author.className = "record-meta";
      author.textContent =
        `작성자: ${record.nickname || "익명"}`;

      const content = document.createElement("p");
      content.textContent = record.content;

      card.append(meta, title, author, content);
      publicRecords.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    publicRecords.textContent =
      "공개 기록을 불러오지 못했습니다. 데이터베이스 설정을 확인해 주세요.";
  }
}

// 내 기록 불러오기
async function loadMyRecords() {
  if (!currentUser) return;

  try {
    const q = query(
      collection(db, "journals"),
      where("ownerId", "==", currentUser.uid)
    );

    const snapshot = await getDocs(q);

    myRecordList.replaceChildren();

    if (snapshot.empty) {
      myRecordList.textContent =
        "아직 작성한 기록이 없습니다.";
      return;
    }

    snapshot.forEach(item => {
      const record = item.data();

      const card = document.createElement("article");
      card.className = "record-card";

      const title = document.createElement("h3");
      title.textContent = record.title;

      const info = document.createElement("div");
      info.className = "record-meta";
      info.textContent =
        `${record.category} · ${record.date || ""}`;

      const content = document.createElement("p");
      content.textContent = record.content;

      const privacy = document.createElement("p");
      privacy.textContent =
        record.isPublic ? "현재 공개 중" : "현재 비공개";

      const actions = document.createElement("div");
      actions.className = "record-actions";

      const toggleButton = document.createElement("button");
      toggleButton.textContent =
        record.isPublic ? "비공개로 변경" : "공개로 변경";

      toggleButton.addEventListener("click", async () => {
        try {
          await updateDoc(
            doc(db, "journals", item.id),
            { isPublic: !record.isPublic }
          );

          await loadMyRecords();
          await loadPublicRecords();

        } catch (error) {
          alert("변경 실패: " + error.message);
        }
      });

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "삭제";

      deleteButton.addEventListener("click", async () => {
        if (!confirm("이 기록을 삭제할까요?")) return;

        try {
          await deleteDoc(
            doc(db, "journals", item.id)
          );

          await loadMyRecords();
          await loadPublicRecords();

        } catch (error) {
          alert("삭제 실패: " + error.message);
        }
      });

      actions.append(toggleButton, deleteButton);
      card.append(info, title, content, privacy, actions);

      myRecordList.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    myRecordList.textContent =
      "내 기록을 불러오지 못했습니다.";
  }
}
