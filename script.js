// Plain JS countdown to target age (default: 60) from a given DOB.
// Defaults to Kostas' DOB: 1997-05-03 (local time).
// You can change defaults below or via the Settings form.

const DEFAULTS = {
  dob: "1997-05-03",   // YYYY-MM-DD (interpreted in user's local time)
  age: 82
};

// Helpers
const $ = (sel) => document.querySelector(sel);

function fmtDate(dt){
  // eg. 3 May 2057, 00:00
  const opts = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit' };
  try{
    return new Intl.DateTimeFormat(undefined, opts).format(dt);
  }catch{
    return dt.toLocaleString();
  }
}

function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function loadSettings(){
  const s = JSON.parse(localStorage.getItem("deathCountdownSettings") || "{}");
  return {
    dob: s.dob || DEFAULTS.dob,
    age: Number.isFinite(s.age) ? s.age : DEFAULTS.age
  };
}

function saveSettings(dob, age){
  localStorage.setItem("deathCountdownSettings", JSON.stringify({ dob, age }));
}

function computeTarget(dobStr, ageYears){
  const [y,m,d] = dobStr.split("-").map(Number);
  const birth = new Date(y, (m-1), d, 0, 0, 0, 0);
  const target = new Date(birth);
  target.setFullYear(target.getFullYear() + ageYears);
  return { birth, target };
}

function breakdown(ms){
  const sec = Math.max(0, Math.floor(ms/1000));
  const days = Math.floor(sec / 86400);
  const hours = Math.floor((sec % 86400) / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = sec % 60;
  return { days, hours, minutes, seconds };
}

function update(){
  const settings = loadSettings();
  const { birth, target } = computeTarget(settings.dob, settings.age);
  const now = new Date();

  const totalSpan = target - birth;
  const elapsed = now - birth;
  const remaining = target - now;

  if (remaining <= 0){
    document.title = "Time reached";
    $("#days").textContent = "0";
    $("#hours").textContent = "0";
    $("#minutes").textContent = "0";
    $("#seconds").textContent = "0";
    $("#targetDate").textContent = fmtDate(target);
    $("#bornDate").textContent = fmtDate(birth);
    $("#progressBar").style.width = "100%";
    $("#progressPct").textContent = "100";
    if ($("#yearsLeft")){
      $("#yearsLeft").textContent = "0";
      $("#monthsLeft").textContent = "0";
      $("#weeksLeft").textContent = "0";
      $("#daysLeftFull").textContent = "0";
      $("#hoursLeft").textContent = "0";
      $("#minutesLeft").textContent = "0";
      $("#secondsLeft").textContent = "0";
    }
    return;
  }

  const { days, hours, minutes, seconds } = breakdown(remaining);
  $("#days").textContent = String(days);
  $("#hours").textContent = String(hours).padStart(2, "0");
  $("#minutes").textContent = String(minutes).padStart(2, "0");
  $("#seconds").textContent = String(seconds).padStart(2, "0");

  $("#targetDate").textContent = fmtDate(target);
  $("#bornDate").textContent = fmtDate(birth);

  const pct = clamp((elapsed / totalSpan) * 100, 0, 100);
  $("#progressBar").style.width = pct.toFixed(6) + "%";
  $("#progressPct").textContent = pct.toFixed(6);

  // extra representations
  const yearsLeft = remaining / (1000 * 60 * 60 * 24 * 365.2425);
  const monthsLeft = yearsLeft * 12;
  const weeksLeft = remaining / (1000 * 60 * 60 * 24 * 7);
  const daysLeftFull = remaining / (1000 * 60 * 60 * 24);
  const hoursLeft = remaining / (1000 * 60 * 60);
  const minutesLeft = remaining / (1000 * 60);
  const secondsLeft = remaining / 1000;

  if ($("#yearsLeft")){
    $("#yearsLeft").textContent = yearsLeft.toFixed(6);
    $("#monthsLeft").textContent = monthsLeft.toFixed(2);
    $("#weeksLeft").textContent = weeksLeft.toFixed(1);
    $("#daysLeftFull").textContent = Math.floor(daysLeftFull).toLocaleString();
    $("#hoursLeft").textContent = Math.floor(hoursLeft).toLocaleString();
    $("#minutesLeft").textContent = Math.floor(minutesLeft).toLocaleString();
    $("#secondsLeft").textContent = Math.floor(secondsLeft).toLocaleString();
  }

  document.title = `${days}d ${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
}

function initForm(){
  const settings = loadSettings();
  const dobInput = $("#dob");
  const ageInput = $("#age");
  dobInput.value = settings.dob;
  ageInput.value = settings.age;

  $("#applyBtn").addEventListener("click", () => {
    const dob = dobInput.value || DEFAULTS.dob;
    const age = parseInt(ageInput.value, 10) || DEFAULTS.age;
    saveSettings(dob, clamp(age, 1, 120));
    update();
  });

  $("#resetBtn").addEventListener("click", () => {
    saveSettings(DEFAULTS.dob, DEFAULTS.age);
    dobInput.value = DEFAULTS.dob;
    ageInput.value = DEFAULTS.age;
    update();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initForm();
  update();
  setInterval(update, 1000);
});
