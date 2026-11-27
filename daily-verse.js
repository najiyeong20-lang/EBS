
const API_URL =
  "https://api.midvash.com/v1/votd?language=ko";

const loading = document.getElementById("verse-loading");
const content = document.getElementById("verse-content");
const error = document.getElementById("verse-error");

const reference = document.getElementById("verse-reference");
const verseText = document.getElementById("verse-text");
const version = document.getElementById("verse-version");
const copyright = document.getElementById("verse-copyright");
const reloadButton = document.getElementById("reload-verse");

async function loadDailyVerse() {
  loading.hidden = false;
  content.hidden = true;
  error.hidden = true;
  reloadButton.disabled = true;

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("API 응답 오류: " + response.status);
    }

    const data = await response.json();

    if (!data.text || !data.reference) {
      throw new Error("성경 구절 데이터가 없습니다.");
    }

    reference.textContent = data.reference;
    verseText.textContent = data.text;
    version.textContent = "번역본: " + (data.version || "한국어");

    copyright.textContent = data.copyright || "";

    loading.hidden = true;
    content.hidden = false;

  } catch (err) {
    console.error("말씀 불러오기 실패:", err);

    loading.hidden = true;
    error.hidden = false;
  } finally {
    reloadButton.disabled = false;
  }
}

reloadButton.addEventListener("click", loadDailyVerse);

loadDailyVerse();

/* ==========================
   오늘의 묵상 저장 기능
========================== */

const reflectionTitle =
  document.getElementById("reflection-title");

const reflectionContent =
  document.getElementById("reflection-content");

const saveReflection =
  document.getElementById("save-reflection");

const saveMessage =
  document.getElementById("save-message");

// 한국 시간 기준 날짜
function getReflectionDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

// 날짜별 저장 키
function getStorageKey() {
  return "ebs-reflection-" + getReflectionDate();
}

// 저장된 묵상 불러오기
function loadReflection() {
  const saved = localStorage.getItem(getStorageKey());

  if (saved) {
    try {
      const data = JSON.parse(saved);

      reflectionTitle.value = data.title || "";
      reflectionContent.value = data.content || "";

      saveMessage.textContent = "저장된 묵상을 불러왔습니다.";
    } catch (error) {
      saveMessage.textContent = "저장 내용을 불러오지 못했습니다.";
    }
  }
}

// 묵상 저장하기
saveReflection.addEventListener("click", function () {
  const data = {
    date: getReflectionDate(),
    title: reflectionTitle.value,
    content: reflectionContent.value
  };

  localStorage.setItem(
    getStorageKey(),
    JSON.stringify(data)
  );

  saveMessage.textContent = "묵상이 저장되었습니다.";
});

// 페이지가 열리면 저장된 내용 불러오기
loadReflection();
