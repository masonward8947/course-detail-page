const STORAGE_KEY = "pottery-course-progress-v1";

const state = {
  data: null,
  done: new Set(),
  open: new Set(),
  query: "",
  onlyIncomplete: false,
};

function loadDone() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (err) {
    return new Set();
  }
}

function saveDone() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.done]));
}

function allLessons() {
  return state.data.chapters.flatMap((chapter) => chapter.lessons);
}

function lessonVisible(lesson) {
  const q = state.query.trim();
  if (q && !lesson.title.includes(q)) return false;
  if (state.onlyIncomplete && state.done.has(lesson.id)) return false;
  return true;
}

function updateProgress() {
  const total = allLessons().length;
  const done = allLessons().filter((lesson) => state.done.has(lesson.id)).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  document.getElementById("progress-text").textContent = `已完成 ${done} / ${total} 课时 · ${pct}%`;
  document.getElementById("progress-bar").style.width = `${pct}%`;
}

function render() {
  const root = document.getElementById("outline");
  root.innerHTML = "";
  let shown = 0;
  const searching = state.query.trim().length > 0;

  state.data.chapters.forEach((chapter) => {
    const lessons = chapter.lessons.filter(lessonVisible);
    if (lessons.length === 0) return;
    shown += lessons.length;
    const expanded = searching || state.onlyIncomplete || state.open.has(chapter.id);

    const section = document.createElement("section");
    section.className = "chapter";
    section.dataset.chapter = chapter.id;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "chapter-toggle";
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    toggle.innerHTML = `<span>${chapter.title}</span><span>${expanded ? "收起" : "展开"} · ${lessons.length} 课时</span>`;
    toggle.addEventListener("click", () => {
      if (state.open.has(chapter.id)) state.open.delete(chapter.id);
      else state.open.add(chapter.id);
      render();
    });

    const list = document.createElement("ul");
    list.className = "lessons";
    list.hidden = !expanded;
    lessons.forEach((lesson) => {
      const item = document.createElement("li");
      item.className = "lesson";
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.checked = state.done.has(lesson.id);
      box.dataset.lesson = lesson.id;
      box.addEventListener("change", () => {
        if (box.checked) state.done.add(lesson.id);
        else state.done.delete(lesson.id);
        saveDone();
        render();
      });
      const text = document.createElement("span");
      text.innerHTML = `${lesson.title}<br><small>${lesson.minutes} 分钟</small>`;
      label.append(box, text);
      item.append(label);
      list.append(item);
    });

    section.append(toggle, list);
    root.append(section);
  });

  document.getElementById("empty").hidden = shown !== 0;
  updateProgress();
}

async function boot() {
  const response = await fetch("data/lessons.json");
  state.data = await response.json();
  state.done = loadDone();
  state.data.chapters.forEach((chapter) => state.open.add(chapter.id));

  document.getElementById("search").addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });
  document.getElementById("only-incomplete").addEventListener("change", (event) => {
    state.onlyIncomplete = event.target.checked;
    render();
  });
  document.getElementById("reset").addEventListener("click", () => {
    state.done.clear();
    saveDone();
    state.query = "";
    state.onlyIncomplete = false;
    document.getElementById("search").value = "";
    document.getElementById("only-incomplete").checked = false;
    render();
  });
  render();
}

boot();
