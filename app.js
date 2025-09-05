const DEFAULT_DATA = {
  timetable: [
    { grade: 6, day: 'Mon', time: '4:00 PM - 5:30 PM' },
    { grade: 7, day: 'Tue', time: '4:00 PM - 5:30 PM' },
    { grade: 8, day: 'Wed', time: '4:00 PM - 5:30 PM' },
    { grade: 9, day: 'Thu', time: '4:00 PM - 5:30 PM' },
    { grade: 10, day: 'Fri', time: '4:00 PM - 6:00 PM' },
    { grade: 11, day: 'Sat', time: '8:30 AM - 10:30 AM' },
  ],
  downloads: [
    { title: 'Grade 6 - Algebra Basics', grade: 6, url: '#', type: 'pdf' },
    { title: 'Grade 9 - Geometry Worksheet', grade: 9, url: '#', type: 'pdf' },
  ],
  papers: [
    { title: 'Grade 11 OL 2021', grade: 11, year: 2021, url: '#' },
    { title: 'Grade 11 OL 2022', grade: 11, year: 2022, url: '#' },
    { title: 'Grade 10 School 2020', grade: 10, year: 2020, url: '#' },
  ],
  online: [
    { title: 'Zoom - Grade 11 Algebra', when: 'Every Fri 7:00 PM', url: 'https://zoom.us' },
    { title: 'Google Meet - Grade 9', when: 'Every Wed 6:30 PM', url: 'https://meet.google.com' },
  ],
  videos: [
    { title: 'Fractions Basics', embed: 'https://www.youtube.com/embed/0aNNYEUARAk', paid: false },
    { title: 'Quadratic Equations Masterclass', embed: 'https://www.youtube.com/embed/8mve0UoSxTo', paid: true },
  ],
};

const ACCESS_CODE = 'EDU2025';
const ADMIN_PASSWORD = 'TEACHER2025';
const STORAGE_KEYS = {
  data: 'edu_site_data',
  paid: 'edu_paid_unlocked',
};

function getData(){
  const raw = localStorage.getItem(STORAGE_KEYS.data);
  if(raw){
    try { return JSON.parse(raw); } catch { /* ignore */ }
  }
  localStorage.setItem(STORAGE_KEYS.data, JSON.stringify(DEFAULT_DATA));
  return DEFAULT_DATA;
}

function saveData(data){
  localStorage.setItem(STORAGE_KEYS.data, JSON.stringify(data));
}

function renderTimetable(){
  const root = document.getElementById('timetableGrid');
  if(!root) return;
  const { timetable } = getData();
  root.innerHTML = timetable.map(item => `
    <article class=\"card\">\n      <div class=\"badge\">Grade ${item.grade}</div>\n      <h3>${item.day}</h3>\n      <p class=\"muted\">${item.time}</p>\n    </article>
  `).join('');
}

function renderDownloads(){
  const root = document.getElementById('downloadsList');
  if(!root) return;
  const { downloads } = getData();
  root.innerHTML = downloads.map(d => `
    <article class=\"card\">\n      <div class=\"badge\">Grade ${d.grade}</div>\n      <h3>${d.title}</h3>\n      <a class=\"btn\" href=\"${d.url}\" download>Download PDF</a>\n    </article>
  `).join('');
}

function initPaperFilters(data){
  const gradeSel = document.getElementById('paperGradeFilter');
  const yearSel = document.getElementById('paperYearFilter');
  if(!gradeSel || !yearSel) return;
  const grades = Array.from(new Set(data.papers.map(p=>p.grade))).sort((a,b)=>a-b);
  const years = Array.from(new Set(data.papers.map(p=>p.year))).sort((a,b)=>b-a);
  gradeSel.innerHTML = ['All',...grades].map(g=>`<option value=\"${g}\">${g}</option>`).join('');
  yearSel.innerHTML = ['All',...years].map(y=>`<option value=\"${y}\">${y}</option>`).join('');
}

function renderPastPapers(){
  const root = document.getElementById('pastPapersList');
  if(!root) return;
  const data = getData();
  initPaperFilters(data);
  const gradeSel = document.getElementById('paperGradeFilter');
  const yearSel = document.getElementById('paperYearFilter');

  function draw(){
    const g = gradeSel.value;
    const y = yearSel.value;
    const list = data.papers.filter(p => (g==='All'||String(p.grade)===g) && (y==='All'||String(p.year)===y));
    root.innerHTML = list.map(p => `
      <article class=\"card\">\n        <div class=\"badge\">Grade ${p.grade}</div>\n        <h3>${p.title}</h3>\n        <a class=\"btn\" href=\"${p.url}\" target=\"_blank\" rel=\"noopener\">Open</a>\n      </article>
    `).join('');
  }

  gradeSel.onchange = draw;
  yearSel.onchange = draw;
  draw();
}

function renderOnlineLinks(){
  const root = document.getElementById('onlineLinks');
  if(!root) return;
  const { online } = getData();
  root.innerHTML = online.map(o => `
    <article class=\"card\">\n      <h3>${o.title}</h3>\n      <p class=\"muted\">${o.when}</p>\n      <a class=\"btn primary\" href=\"${o.url}\" target=\"_blank\" rel=\"noopener\">Join</a>\n    </article>
  `).join('');
}

function isPaidUnlocked(){
  return localStorage.getItem(STORAGE_KEYS.paid) === 'yes';
}

function renderVideos(){
  const root = document.getElementById('videoGallery');
  if(!root) return;
  const { videos } = getData();
  const unlocked = isPaidUnlocked();
  root.innerHTML = videos.map(v => {
    if(!v.paid){
      return `<div class=\"video\"><iframe src=\"${v.embed}\" title=\"${v.title}\" frameborder=\"0\" allowfullscreen></iframe></div>`;
    }
    if(unlocked){
      return `<div class=\"video\"><span class=\"lock\">Paid</span><iframe src=\"${v.embed}\" title=\"${v.title}\" frameborder=\"0\" allowfullscreen></iframe></div>`;
    }
    return `<div class=\"video\"><img src=\"https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?q=80&w=1200&auto=format&fit=crop\" alt=\"Locked\"/><span class=\"lock\">Locked</span></div>`;
  }).join('');
}

function setupUnlockFlow(){
  const btn = document.getElementById('unlockPaidBtn');
  const dlg = document.getElementById('unlockDialog');
  const input = document.getElementById('accessCodeInput');
  const confirm = document.getElementById('confirmUnlockBtn');
  if(!btn || !dlg) return;
  btn.onclick = () => dlg.showModal();
  confirm?.addEventListener('click', (e) => {
    e.preventDefault();
    if(input.value.trim() === ACCESS_CODE){
      localStorage.setItem(STORAGE_KEYS.paid, 'yes');
      dlg.close();
      renderVideos();
      alert('Paid content unlocked for this browser.');
    } else {
      alert('Invalid code');
    }
  });
}

function setupMobileMenu(){
  const btn = document.getElementById('mobileMenuBtn');
  const links = document.querySelector('.nav-links');
  if(!btn||!links) return;
  btn.addEventListener('click',()=>{
    const visible = getComputedStyle(links).display !== 'none';
    links.style.display = visible ? 'none' : 'flex';
  });
}

function setupAdminShortcut(){
  document.addEventListener('keydown', (e) => {
    if(e.ctrlKey && e.altKey && (e.key === 'a' || e.key === 'A')){
      const pass = prompt('Enter admin password');
      if(pass === ADMIN_PASSWORD){
        window.location.href = 'admin.html';
      } else if(pass){
        alert('Wrong password');
      }
    }
  });
}

function init(){
  document.getElementById('year').textContent = String(new Date().getFullYear());
  renderTimetable();
  renderDownloads();
  renderPastPapers();
  renderOnlineLinks();
  renderVideos();
  setupUnlockFlow();
  setupMobileMenu();
  setupAdminShortcut();
}

document.addEventListener('DOMContentLoaded', init);
