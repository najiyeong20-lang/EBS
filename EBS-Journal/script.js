
// ==================================
// 1. 기본 요소 가져오기
// ==================================

const calendarPage = document.getElementById("calendarPage");
const journalPage = document.getElementById("journalPage");
const archivePage = document.getElementById("archivePage");

const calendarGrid = document.getElementById("calendarGrid");
const monthTitle = document.getElementById("monthTitle");

const bibleReading = document.getElementById("bibleReading");
const keyVerse = document.getElementById("keyVerse");
const keyPoints = document.getElementById("keyPoints");
const reflection = document.getElementById("reflection");

let currentDate = new Date();
let selectedDate = getLocalDateString(new Date());


// ==================================
// 2. 날짜를 YYYY-MM-DD로 변환
// ==================================

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


// ==================================
// 3. 저장된 기록 가져오기
// ==================================

function getRecords() {
  try {
    return JSON.parse(
      localStorage.getItem("ebsRecords")
    ) || {};
  } catch (error) {
    return {};
  }
}


// ==================================
// 4. 달력 생성
// ==================================

function renderCalendar() {

  calendarGrid.innerHTML = "";

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  monthTitle.textContent =
    `${currentDate.toLocaleString("en-US", { month: "long" })} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const records = getRecords();
  const today = getLocalDateString(new Date());

  // 첫째 날 이전의 빈 공간
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    calendarGrid.appendChild(empty);
  }

  // 날짜 생성
  for (let day = 1; day <= lastDate; day++) {

    const date = new Date(year, month, day);
    const dateString = getLocalDateString(date);

    const button = document.createElement("button");
    button.className = "day";
    button.textContent = day;
    button.type = "button";

    if (dateString === today) {
      button.classList.add("today");
    }

    if (dateString === selectedDate) {
      button.classList.add("selected");
    }

    if (records[dateString]) {
      button.classList.add("has-record");
    }

    button.addEventListener("click", () => {
      selectedDate = dateString;
      openJournal();
    });

    calendarGrid.appendChild(button);
  }
}


// ==================================
// 5. 날짜별 기록 화면 열기
// ==================================

function openJournal() {

  calendarPage.classList.add("hidden");
  archivePage.classList.add("hidden");
  journalPage.classList.remove("hidden");

  const date = new Date(selectedDate + "T12:00:00");

  document.getElementById("selectedDateText").textContent =
    date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long"
    });

  loadJournal();
}


// ==================================
// 6. 기존 기록 불러오기
// ==================================

function loadJournal() {

  const records = getRecords();
  const record = records[selectedDate] || {};

  bibleReading.value = record.bibleReading || "";
  keyVerse.value = record.keyVerse || "";
  keyPoints.value = record.keyPoints || "";
  reflection.value = record.reflection || "";
}


// ==================================
// 7. 기록 저장하기
// ==================================

document.getElementById("journalForm")
  .addEventListener("submit", function(event) {

    event.preventDefault();

    const record = {
      bibleReading: bibleReading.value.trim(),
      keyVerse: keyVerse.value.trim(),
      keyPoints: keyPoints.value.trim(),
      reflection: reflection.value.trim()
    };

    const hasContent = Object.values(record).some(value => value !== "");

    if (!hasContent) {
      alert("저장할 내용을 입력해 주세요.");
      return;
    }

    const records = getRecords();

    records[selectedDate] = record;

    localStorage.setItem(
      "ebsRecords",
      JSON.stringify(records)
    );

    alert("오늘의 말씀과 묵상이 저장되었습니다!");

    renderCalendar();
  });


// ==================================
// 8. 기록 삭제하기
// ==================================

document.getElementById("deleteButton")
  .addEventListener("click", function() {

    const records = getRecords();

    if (!records[selectedDate]) {
      alert("삭제할 기록이 없습니다.");
      return;
    }

    const confirmed = confirm("이 날짜의 기록을 삭제할까요?");

    if (!confirmed) return;

    delete records[selectedDate];

    localStorage.setItem(
      "ebsRecords",
      JSON.stringify(records)
    );

    loadJournal();
    renderCalendar();

    alert("기록이 삭제되었습니다.");
  });


// ==================================
// 9. 달력으로 돌아가기
// ==================================

function openCalendar() {

  journalPage.classList.add("hidden");
  archivePage.classList.add("hidden");
  calendarPage.classList.remove("hidden");

  renderCalendar();
}

document.getElementById("backToCalendar")
  .addEventListener("click", openCalendar);

document.getElementById("homeLink")
  .addEventListener("click", function(event) {
    event.preventDefault();
    openCalendar();
  });

document.getElementById("archiveBack")
  .addEventListener("click", openCalendar);


// ==================================
// 10. 이전 달과 다음 달
// ==================================

document.getElementById("prevMonth")
  .addEventListener("click", function() {

    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() - 1);

    renderCalendar();
  });

document.getElementById("nextMonth")
  .addEventListener("click", function() {

    currentDate.setDate(1);
    currentDate.setMonth(currentDate.getMonth() + 1);

    renderCalendar();
  });


// ==================================
// 11. 기록 모아보기
// ==================================

function openArchive() {

  calendarPage.classList.add("hidden");
  journalPage.classList.add("hidden");
  archivePage.classList.remove("hidden");

  document.getElementById("searchInput").value = "";

  renderArchive("");
}

document.getElementById("archiveNav")
  .addEventListener("click", openArchive);

document.getElementById("calendarNav")
  .addEventListener("click", openCalendar);


// ==================================
// 12. 과거 기록 검색
// ==================================

function renderArchive(keyword) {

  const archiveList = document.getElementById("archiveList");
  const records = getRecords();

  archiveList.innerHTML = "";

  const dates = Object.keys(records).sort().reverse();

  const filteredDates = dates.filter(date => {

    const record = records[date];

    const content = [
      date,
      record.bibleReading,
      record.keyVerse,
      record.keyPoints,
      record.reflection
    ].join(" ").toLowerCase();

    return content.includes(keyword.toLowerCase());
  });

  if (filteredDates.length === 0) {

    archiveList.textContent = "검색 결과가 없습니다.";
    archiveList.className = "archive-list empty-message";

    return;
  }

  archiveList.className = "archive-list";

  filteredDates.forEach(date => {

    const record = records[date];

    const item = document.createElement("article");
    item.className = "archive-item";
    item.tabIndex = 0;
    item.setAttribute("role", "button");

    const heading = document.createElement("h3");
    heading.textContent = date;

    const reading = document.createElement("p");
    reading.textContent = record.bibleReading || "성경 본문 미입력";

    const verse = document.createElement("p");
    verse.textContent = record.keyVerse || "핵심 구절 미입력";

    item.append(heading, reading, verse);

    function selectRecord() {
      selectedDate = date;
      openJournal();
    }

    item.addEventListener("click", selectRecord);

    item.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectRecord();
      }
    });

    archiveList.appendChild(item);
  });
}

document.getElementById("searchInput")
  .addEventListener("input", function() {

    renderArchive(this.value.trim());
  });


// ==================================
// 13. 홈페이지 처음 실행
// ==================================

renderCalendar();
// ==================================
// 14. 기록 백업하기
// ==================================

document.getElementById("exportButton")
  .addEventListener("click", function() {

    const records = getRecords();

    if (Object.keys(records).length === 0) {
      alert("백업할 기록이 없습니다.");
      return;
    }

    const data = JSON.stringify(records, null, 2);

    const blob = new Blob(
      [data],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "EBS-Journal-Backup.json";

    link.click();

    URL.revokeObjectURL(url);

    alert("백업 파일을 다운로드했습니다!");
  });


// ==================================
// 15. 백업 파일 불러오기
// ==================================

const importButton = document.getElementById("importButton");
const importFile = document.getElementById("importFile");

importButton.addEventListener("click", function() {
  importFile.click();
});

importFile.addEventListener("change", function(event) {

  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {

    try {

      const importedRecords = JSON.parse(e.target.result);

      if (
        !importedRecords ||
        typeof importedRecords !== "object" ||
        Array.isArray(importedRecords)
      ) {
        throw new Error("올바르지 않은 백업 파일입니다.");
      }

      const validRecord = record =>
        record &&
        typeof record === "object" &&
        !Array.isArray(record) &&
        ["bibleReading", "keyVerse", "keyPoints", "reflection"]
          .every(key =>
            record[key] === undefined ||
            typeof record[key] === "string"
          );

      const dates = Object.keys(importedRecords);

      if (
        dates.length === 0 ||
        !dates.every(date =>
          /^\d{4}-\d{2}-\d{2}$/.test(date) &&
          validRecord(importedRecords[date])
        )
      ) {
        throw new Error("백업 파일의 내용이 올바르지 않습니다.");
      }

      const currentRecords = getRecords();

      const confirmed = confirm(
        "백업 기록을 불러올까요?\n" +
        "현재 기록은 유지되며, 날짜가 겹치는 기록은 백업 내용으로 변경됩니다."
      );

      if (!confirmed) return;

      const mergedRecords = {
        ...currentRecords,
        ...importedRecords
      };

      localStorage.setItem(
        "ebsRecords",
        JSON.stringify(mergedRecords)
      );

      renderCalendar();

      alert("백업 기록을 성공적으로 복원했습니다!");

      openArchive();

    } catch (error) {

      alert("백업 파일을 읽을 수 없습니다.\n" + error.message);

    } finally {

      importFile.value = "";

    }
  };

  reader.readAsText(file);
});