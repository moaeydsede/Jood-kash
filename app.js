const CONFIG = {
  WALLETS_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRssV-EjmeIgbkKDHhZipxc3yiojVIrsmNzs64GTF3LDsht4HNQaTvxtG1Yvikj4ULFKWqJwQobJgQ9/pub?gid=1099804044&single=true&output=csv",
  TXNS_CSV: "https://docs.google.com/spreadsheets/d/e/2PACX-1vRssV-EjmeIgbkKDHhZipxc3yiojVIrsmNzs64GTF3LDsht4HNQaTvxtG1Yvikj4ULFKWqJwQobJgQ9/pub?gid=743977498&single=true&output=csv"
};

const $=id=>document.getElementById(id);

function parseCSV(t){return t.trim().split('\n').map(r=>r.split(','));}
function fmt(n){return Number(n||0).toLocaleString('ar-EG');}

async function load(){
  document.getElementById("loading").style.display="flex";
  const [wcsv,tcsv]=await Promise.all([fetch(CONFIG.WALLETS_CSV),fetch(CONFIG.TXNS_CSV)]);
  const wallets=parseCSV(await wcsv.text()).slice(1);
  const txns=parseCSV(await tcsv.text()).slice(1);

  let grand=0;
  wallets.forEach(w=>grand+=Number(w[7]||0));
  $("grand").textContent=fmt(grand);

  const sel=$("walletPick");
  sel.innerHTML='<option value="">كل الحسابات</option>'+wallets.map(w=>`<option value="${w[0]}">${w[1]}</option>`).join("");

  window.ALL_TXNS=txns;
  filter();
  document.getElementById("loading").style.display="none";
}

function filter(){
  const from=$("dateFrom").value,to=$("dateTo").value,wid=$("walletPick").value,q=$("q").value.toLowerCase();
  let rec=0,pay=0,rows="";
  window.ALL_TXNS.forEach(t=>{
    const d=t[0],id=t[2];
    if(wid && id!==wid) return;
    if(from && d<from) return;
    if(to && d>to) return;
    if(q && !(t[5]+t[6]).toLowerCase().includes(q)) return;
    rec+=Number(t[3]||0);
    pay+=Number(t[4]||0);
    rows+=`<tr><td>${d}</td><td>${t[1]}</td><td>${fmt(t[3])}</td><td>${fmt(t[4])}</td><td>${t[5]}</td><td>${t[6]}</td></tr>`;
  });
  $("rangeRec").textContent=fmt(rec);
  $("rangePay").textContent=fmt(pay);
  $("txBody").innerHTML=rows||'<tr><td colspan="6">لا توجد عمليات</td></tr>';
}

window.onload=()=>{
  $("btnRefresh").onclick=load;
  $("btnApply").onclick=filter;
  $("dateFrom").onchange=filter;
  $("dateTo").onchange=filter;
  $("walletPick").onchange=filter;
  $("q").oninput=filter;
  load();
};
