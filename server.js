// Gold News Calendar — serveur Node.js 18+
// Clés conservées ici côté serveur, jamais dans le navigateur.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

function loadEnv() {
  const file = path.join(__dirname, ".env");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnv();
const PORT = Number(process.env.PORT || 8080);
const MIME = {".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json"};
const send = (res, code, data, type="application/json; charset=utf-8") => {
  res.writeHead(code, {"Content-Type":type,"Cache-Control":"no-store"});
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
};
const isoDay = d => d.toISOString().slice(0,10);
const start = new Date();
const finish = new Date(Date.now()+7*86400000);
const demoEvents = [
 {id:"demo-cpi",date:new Date(new Date().setHours(14,30,0,0)).toISOString(),country:"États-Unis",event:"EXEMPLE — publication de l’inflation (CPI)",category:"Inflation",importance:3,forecast:"—",previous:"—",actual:"",source:"Exemple fictif",gold:"Si l’inflation dépasse les attentes, les marchés peuvent anticiper des taux plus élevés : cela peut soutenir le dollar et les rendements, parfois défavorables à l’or. Une surprise à la baisse peut produire l’effet inverse."},
 {id:"demo-fed",date:new Date(new Date().setHours(16,0,0,0)).toISOString(),country:"États-Unis",event:"EXEMPLE — intervention d’un membre de la Fed",category:"Banques centrales",importance:3,forecast:"—",previous:"—",actual:"",source:"Exemple fictif",gold:"Un discours plus strict sur les taux peut peser sur l’or ; un discours plus souple peut le soutenir. Il faut lire les propos exacts et observer la réaction du dollar et des rendements."},
 {id:"demo-jobs",date:new Date(new Date().setHours(18,0,0,0)).toISOString(),country:"États-Unis",event:"EXEMPLE — indicateur de l’emploi",category:"Emploi",importance:2,forecast:"—",previous:"—",actual:"",source:"Exemple fictif",gold:"L’emploi influence les anticipations de taux. L’effet sur l’or dépend du détail des chiffres et du contexte général."}
];
function goldContext(e) {
 const s = `${e.Event||""} ${e.Category||""}`.toLowerCase();
 if (/cpi|inflation|consumer price|pce|prix/.test(s)) return "L’inflation peut modifier les anticipations de taux. Une surprise forte peut soutenir les rendements et le dollar, parfois défavorables à l’or ; une surprise faible peut produire l’effet inverse. Réaction non garantie.";
 if (/fed|interest rate|fomc|central bank|rate decision|taux/.test(s)) return "Les indications sur les taux et le ton de la banque centrale peuvent influencer le dollar et les rendements réels, deux facteurs importants pour l’or. Lire le communiqué et le contexte.";
 if (/nonfarm|payroll|employment|unemployment|jobless|emploi/.test(s)) return "L’emploi influence les attentes de politique monétaire. Des chiffres robustes peuvent soutenir les anticipations de taux ; des chiffres faibles peuvent les réduire. L’effet sur l’or dépend du détail des données.";
 if (/gdp|gross domestic|growth|pmi/.test(s)) return "La croissance peut influencer les anticipations de taux et l’appétit pour le risque. Le lien avec l’or est indirect et dépend du dollar et des rendements.";
 return "Impact indirect ou incertain. Vérifier la réaction du dollar, des rendements obligataires et le contexte géopolitique avant toute interprétation.";
}
async function calendar() {
 const key = process.env.TE_API_KEY;
 if (!key) return {mode:"demo",events:demoEvents,source:"Exemples fictifs",notice:"Pour un calendrier économique réel et structuré, connecter une API sous licence (ex. Trading Economics)."};
 const url = `https://api.tradingeconomics.com/calendar/country/All/${isoDay(start)}/${isoDay(finish)}?c=${encodeURIComponent(key)}&f=json`;
 const r = await fetch(url);
 if (!r.ok) throw new Error("Calendrier externe indisponible (HTTP "+r.status+")");
 const rows = await r.json();
 const events = rows.filter(e => Number(e.Importance)>=2 || /USD|United States/i.test(`${e.Country} ${e.Currency}`))
  .map(e => ({id:String(e.CalendarId||`${e.Date}-${e.Event}`),date:e.Date,country:e.Country,event:e.Event,category:e.Category,importance:Number(e.Importance)||1,forecast:e.Forecast||e.TEForecast||"—",previous:e.Previous||"—",actual:e.Actual||"",source:"Trading Economics",gold:goldContext(e)}));
 return {mode:"live",events,source:"Trading Economics API"};
}
async function worldNews() {
 // GDELT DOC 2.0 : recherche d'articles d'actualité mondiale, sans clé API.
 const queries = [
  {key:"gold",label:"Or et métaux précieux",q:'(gold OR bullion OR XAUUSD)'},
  {key:"macro",label:"Inflation, dollar et banques centrales",q:'(Federal Reserve OR Fed OR inflation OR interest rates OR central bank OR dollar)'},
  {key:"world",label:"Géopolitique et commerce mondial",q:'(geopolitical OR sanctions OR tariff OR trade war OR conflict)'}
 ];
 const results = await Promise.all(queries.map(async item => {
  const p = new URLSearchParams({query:item.q,mode:"ArtList",format:"json",maxrecords:"12",timespan:"24h",sort:"DateDesc"});
  const r = await fetch("https://api.gdeltproject.org/api/v2/doc/doc?"+p.toString(), {headers:{"User-Agent":"GoldNewsCalendar/1.0"}});
  if (!r.ok) throw new Error("GDELT indisponible");
  const data = await r.json();
  return (data.articles||[]).map(a=>({id:a.url||a.url_mobile||`${item.key}-${a.seendate}`,topic:item.label,title:a.title||"Article sans titre",url:a.url||a.url_mobile||"",domain:a.domain||"",language:a.language||"",seen:a.seendate||"",source:"GDELT"}));
 }));
 const seen = new Set(), articles=[];
 for (const group of results) for (const a of group) if(a.url && !seen.has(a.url)){seen.add(a.url);articles.push(a)}
 articles.sort((a,b)=>String(b.seen).localeCompare(String(a.seen)));
 return {mode:"live",articles:articles.slice(0,30),source:"GDELT DOC 2.0"};
}
async function xPosts() {
 const token=process.env.X_BEARER_TOKEN;
 const handles=(process.env.X_APPROVED_HANDLES||"").split(",").map(s=>s.trim().replace(/^@/,"")).filter(Boolean);
 if(!token || !handles.length) return {mode:"off",posts:[],notice:"Flux X facultatif : ajoute un Bearer Token et des comptes approuvés dans .env."};
 const query=`(${handles.map(h=>`from:${h}`).join(" OR ")}) is:verified -is:retweet`;
 const params=new URLSearchParams({query,max_results:"30","tweet.fields":"created_at,author_id","user.fields":"name,username,verified","expansions":"author_id"});
 const r=await fetch("https://api.x.com/2/tweets/search/recent?"+params,{headers:{Authorization:`Bearer ${token}`}});
 if(!r.ok) throw new Error("API X indisponible (HTTP "+r.status+")");
 const data=await r.json(), users=new Map((data.includes?.users||[]).map(u=>[u.id,u]));
 const allowed=new Set(handles.map(h=>h.toLowerCase()));
 const posts=(data.data||[]).map(t=>{const u=users.get(t.author_id)||{};return{id:t.id,username:u.username,name:u.name,verified:u.verified,text:t.text,created_at:t.created_at,url:`https://x.com/${u.username||"i"}/status/${t.id}`}})
  .filter(p=>p.verified===true && allowed.has((p.username||"").toLowerCase()));
 return {mode:"live",posts};
}

function probabilityStatus(horizon="1h") {
 const allowed = new Set(["15m","1h","4h","1d"]);
 const h = allowed.has(horizon) ? horizon : "1h";
 return {
  status:"not_calculated",
  horizon:h,
  probabilities:null,
  confidence:null,
  sample_size:0,
  message:"Probabilités non calculées : aucune série historique XAUUSD horodatée et aucun jeu de données d'événements vérifié ne sont configurés.",
  requirements:[
   "Historique XAUUSD avec horodatage et fréquence suffisante",
   "Dates/heures exactes des annonces, consensus et résultats réels",
   "Définition stable des scénarios haussier, neutre et baissier",
   "Entraînement et test chronologiques sans fuite de données",
   "Calibration mesurée (Brier score, log-loss) et taille d'échantillon affichée"
  ],
  methodology:"Les probabilités ne seront affichées qu'après validation sur des données historiques hors échantillon. Les résultats devront être recalibrés et accompagnés du nombre d'observations et d'une mesure d'incertitude."
 };
}

const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,`http://${req.headers.host||"localhost"}`);
 if(req.method==="GET"&&u.pathname==="/api/probabilities"){return send(res,200,probabilityStatus(u.searchParams.get("horizon")||"1h"));}
 if(req.method==="GET"&&u.pathname==="/api/calendar"){try{return send(res,200,await calendar())}catch(e){return send(res,200,{mode:"demo",events:demoEvents,source:"Exemples fictifs",notice:e.message})}}
 if(req.method==="GET"&&u.pathname==="/api/news"){try{return send(res,200,await worldNews())}catch(e){return send(res,200,{mode:"off",articles:[],notice:e.message})}}
 if(req.method==="GET"&&u.pathname==="/api/x"){try{return send(res,200,await xPosts())}catch(e){return send(res,200,{mode:"off",posts:[],notice:e.message})}}
 const publicRoot=path.join(__dirname,"public");
 const rootIndex=path.join(__dirname,"index.html");
 const requested=u.pathname==="/"?"index.html":decodeURIComponent(u.pathname).replace(/^\/+/,"");
 let file=path.resolve(publicRoot,requested);
 if(!file.startsWith(publicRoot+path.sep))return send(res,403,{error:"Accès refusé"});
 // Also support index.html placed at repository root for uploads from iPhone.
 if(u.pathname==="/" && !fs.existsSync(file) && fs.existsSync(rootIndex)) file=rootIndex;
 fs.readFile(file,(err,buf)=>{if(err)return send(res,404,{error:"Fichier introuvable"});send(res,200,buf,MIME[path.extname(file)]||"application/octet-stream")});
});
server.listen(PORT,()=>console.log(`Gold News Calendar ouvert : http://localhost:${PORT}`));
