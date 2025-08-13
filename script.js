
const $ = (sel) => document.querySelector(sel);
const statusBox = $("#status");
const statusText = $("#statusText");
const resultBox = $("#result");
const btn = $("#findBtn");

btn.addEventListener("click", findRSS);
$("#siteUrl").addEventListener("keydown", (e)=>{ if(e.key==="Enter") findRSS(); });

function showStatus(msg){ statusText.textContent = msg; statusBox.classList.remove("hidden"); }
function hideStatus(){ statusBox.classList.add("hidden"); }

function normalizeUrl(u){
  try{
    let s = u.trim();
    if(!/^https?:\/\//i.test(s)) s = "https://" + s;
    const url = new URL(s);
    url.hash = ""; // ignore fragments
    return url.toString();
  }catch{ return null; }
}

async function findRSS(){
  const raw = $("#siteUrl").value;
  const site = normalizeUrl(raw);
  resultBox.innerHTML = "";
  if(!site){ resultBox.innerHTML = `<div class="cardy err">Please enter a valid URL (e.g. https://example.com).</div>`; return; }
  showStatus("Searching…");

  try{
    const res = await fetch(`/.netlify/functions/findRSS?url=${encodeURIComponent(site)}`);
    const data = await res.json();

    hideStatus();
    if(data.error){
      resultBox.innerHTML = `<div class="cardy err">${data.error}</div>`;
      return;
    }

    if(data.candidates?.length){
      const items = data.candidates.map((c,i)=>{
        const label = c.type ? `${c.type.toUpperCase()} feed` : "Feed";
        return `<div class="cardy">
          <h3>${i===0 ? "Best match" : "Alternative" } — ${label}</h3>
          <a href="${c.url}" target="_blank" rel="noopener">${c.url}</a>
        </div>`;
      }).join("");
      resultBox.innerHTML = items;
    }else if(data.feedUrl){
      resultBox.innerHTML = `<div class="cardy"><h3>Feed</h3><a href="${data.feedUrl}" target="_blank" rel="noopener">${data.feedUrl}</a></div>`;
    }else{
      resultBox.innerHTML = `<div class="cardy err">No RSS/Atom feed found.</div>`;
    }
  }catch(e){
    hideStatus();
    resultBox.innerHTML = `<div class="cardy err">Network error. Please try again.</div>`;
  }
}
