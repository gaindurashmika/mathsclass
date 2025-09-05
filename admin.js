const ADMIN_PASSWORD = 'TEACHER2025';
const STORAGE_KEYS = { data: 'edu_site_data' };

function getData(){
  const raw = localStorage.getItem(STORAGE_KEYS.data);
  if(!raw){ return { timetable:[], downloads:[], papers:[], online:[], videos:[] }; }
  try { return JSON.parse(raw); } catch { return { timetable:[], downloads:[], papers:[], online:[], videos:[] }; }
}
function setData(data){
  localStorage.setItem(STORAGE_KEYS.data, JSON.stringify(data));
}

function requireAuth(){
  const token = sessionStorage.getItem('admin_ok');
  const sections = document.getElementById('adminSections');
  sections.style.display = token === 'yes' ? 'grid' : 'none';
}

function renderTable(){
  const data = getData();
  const table = document.getElementById('dataTable');
  const counts = {
    timetable: data.timetable?.length || 0,
    downloads: data.downloads?.length || 0,
    papers: data.papers?.length || 0,
    online: data.online?.length || 0,
    videos: data.videos?.length || 0,
  };
  table.innerHTML = `
    <tr><th>Type</th><th>Count</th></tr>
    <tr><td>Timetable</td><td>${counts.timetable}</td></tr>
    <tr><td>Downloads</td><td>${counts.downloads}</td></tr>
    <tr><td>Past Papers</td><td>${counts.papers}</td></tr>
    <tr><td>Online Links</td><td>${counts.online}</td></tr>
    <tr><td>Videos</td><td>${counts.videos}</td></tr>
  `;
}

function addItem(){
  const type = document.getElementById('contentType').value;
  const title = document.getElementById('title').value.trim();
  const url = document.getElementById('url').value.trim();
  const grade = Number(document.getElementById('grade').value.trim());
  const year = Number(document.getElementById('year').value.trim());
  const paid = document.getElementById('paid').checked;
  const data = getData();

  if(type==='download'){
    data.downloads = data.downloads || [];
    data.downloads.push({ title, grade, url, type:'pdf' });
  } else if(type==='video'){
    data.videos = data.videos || [];
    data.videos.push({ title, embed:url, paid: !!paid });
  } else if(type==='paper'){
    data.papers = data.papers || [];
    data.papers.push({ title, grade, year, url });
  } else if(type==='timetable'){
    data.timetable = data.timetable || [];
    data.timetable.push({ grade, day: title || 'Day', time: url || 'Time' });
  } else if(type==='online'){
    data.online = data.online || [];
    data.online.push({ title, when: year ? String(year) : 'Upcoming', url });
  }

  setData(data);
  renderTable();
  alert('Added');
}

function saveAll(){
  try{
    const data = getData();
    setData(data);
    alert('Saved');
  }catch(e){ alert('Failed to save'); }
}

function init(){
  document.getElementById('loginBtn').onclick = () => {
    const pass = document.getElementById('adminPassword').value;
    if(pass === ADMIN_PASSWORD){
      sessionStorage.setItem('admin_ok','yes');
      requireAuth();
    } else {
      alert('Wrong password');
    }
  };
  document.getElementById('logoutBtn').onclick = () => {
    sessionStorage.removeItem('admin_ok');
    requireAuth();
  };
  document.getElementById('addBtn').onclick = addItem;
  document.getElementById('saveBtn').onclick = saveAll;
  requireAuth();
  renderTable();
}

document.addEventListener('DOMContentLoaded', init);
