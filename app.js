const starterShops = [
  {id:1,name:"The Wydown",city:"Washington, DC",area:"14th Street",lat:38.9165,lng:-77.0320,art:"linear-gradient(135deg,#8f563e,#d5a279)",rating:4.7,price:"$$",description:"A bright neighborhood stop with carefully made espresso and excellent pastries.",tags:["pastries","date","espresso"],moods:["Treat myself","Coffee date","Something new"]},
  {id:2,name:"Dua Coffee",city:"Washington, DC",area:"McPherson Square",lat:38.9022,lng:-77.0340,art:"linear-gradient(135deg,#4c382d,#bc8a59)",rating:4.8,price:"$$",description:"Indonesian coffee, warm hospitality, and drinks you will think about later.",tags:["unique drinks","cozy","espresso"],moods:["Something new","Treat myself"]},
  {id:3,name:"Lost Sock Roasters",city:"Washington, DC",area:"Takoma",lat:38.9740,lng:-77.0188,art:"linear-gradient(135deg,#58705f,#b6bea2)",rating:4.7,price:"$$",description:"Colorful, relaxed, and serious about sourcing beautiful coffees.",tags:["reading","pour over","outdoor"],moods:["Quiet reading","Something new","Sunny patio"]},
  {id:4,name:"Yellow",city:"Washington, DC",area:"Georgetown",lat:38.9032,lng:-77.0616,art:"linear-gradient(135deg,#c88856,#e8c58d)",rating:4.8,price:"$$",description:"Levantine flavors, memorable pastries, and a lively morning atmosphere.",tags:["pastries","date","unique drinks"],moods:["Coffee date","Treat myself","Something new"]},
  {id:5,name:"Café Unido",city:"Washington, DC",area:"La Cosecha",lat:38.9080,lng:-76.9978,art:"linear-gradient(135deg,#527066,#bd9a69)",rating:4.6,price:"$$",description:"Panamanian coffee in a beautiful market made for lingering.",tags:["date","pour over","social"],moods:["Coffee date","Something new"]},
  {id:6,name:"Grace Street Coffee",city:"Washington, DC",area:"Georgetown",lat:38.9030,lng:-77.0627,art:"linear-gradient(135deg,#2e4641,#839884)",rating:4.6,price:"$",description:"Minimal, focused coffee with enough room to settle into your day.",tags:["work","espresso","modern"],moods:["Get things done","Quick espresso"]},
  {id:7,name:"Sey Coffee",city:"New York, NY",area:"Bushwick",lat:40.7051,lng:-73.9224,art:"linear-gradient(135deg,#7d8066,#d9c9a3)",rating:4.8,price:"$$",description:"Light-roast coffee destination in a plant-filled, design-forward space.",tags:["pour over","modern","destination"],moods:["Something new","Quiet reading"]},
  {id:8,name:"La Cabra",city:"New York, NY",area:"East Village",lat:40.7295,lng:-73.9874,art:"linear-gradient(135deg,#745648,#d6b08c)",rating:4.7,price:"$$",description:"Scandinavian coffee and exceptional cardamom buns in a calm room.",tags:["pastries","date","reading"],moods:["Treat myself","Coffee date","Quiet reading"]},
  {id:9,name:"Dayglow",city:"Los Angeles, CA",area:"Silver Lake",lat:34.0910,lng:-118.2778,art:"linear-gradient(135deg,#e07b56,#efbd7c)",rating:4.7,price:"$$$",description:"A playful tasting room for rare coffees and unexpected drinks.",tags:["unique drinks","destination","modern"],moods:["Something new","Treat myself"]},
  {id:10,name:"Barista",city:"Portland, OR",area:"Pearl District",lat:45.5267,lng:-122.6840,art:"linear-gradient(135deg,#5b4334,#a98362)",rating:4.6,price:"$$",description:"A Portland classic built around rotating roasters and polished espresso.",tags:["espresso","work","classic"],moods:["Quick espresso","Get things done"]},
  {id:11,name:"Café Integral",city:"Chicago, IL",area:"River North",lat:41.8948,lng:-87.6343,art:"linear-gradient(135deg,#4a5c52,#c69f6f)",rating:4.6,price:"$$",description:"Nicaraguan coffee served with clarity in an intimate downtown cafe.",tags:["espresso","cozy","unique drinks"],moods:["Quick espresso","Something new"]},
  {id:12,name:"Broadsheet",city:"Cambridge, MA",area:"Harvard Square",lat:42.3734,lng:-71.1188,art:"linear-gradient(135deg,#6a4d3e,#c3a17d)",rating:4.7,price:"$$",description:"Thoughtful roasting, seasonal drinks, and a space suited to slow afternoons.",tags:["reading","work","pour over"],moods:["Quiet reading","Get things done"]},
];
let shops = [...starterShops, ...loadDiscovered()];

const moods = [["All moods","✦"],["Coffee date","♡"],["Quiet reading","⌁"],["Get things done","✓"],["Treat myself","☼"],["Something new","↗"],["Sunny patio","☀"],["Quick espresso","⚡"]];
const returnReasons = [["coffee","The coffee"],["atmosphere","Atmosphere"],["pastries","Pastries"],["work","Working"],["reading","Reading"],["date","A date"]];
const stampColors = ["#b8433f","#2766a5","#1f7a62","#d1862c","#6f55a1","#c94f77"];
const state = loadState();
let selectedMood = "All moods";
let currentShop = null;
let selectedReasons = [];
let passportPage = 0;
let map = null;
let mapMarkers = [];
let searchCenter = null;
let currentResults = null;
let selectedPlace = null;
let suggestionTimer = null;
let suggestionRequest = 0;
let currentView = "home";
let selectedShopId = null;
let visibleResults = 9;
let visitRating = 0;
let entryRating = 0;
let resultTitle = "Coffee shops near Washington, DC";
let filteredShopIds = [];

function initializeDC(){
  searchCenter={lat:38.9072,lng:-77.0369,label:"Washington, DC"};
  const dcShops=starterShops.filter(shop=>shop.city==="Washington, DC").map(shop=>({...shop,distance:haversineMiles(searchCenter.lat,searchCenter.lng,shop.lat,shop.lng)}));
  const catalog=new Map(shops.map(shop=>[String(shop.id),shop]));dcShops.forEach(shop=>catalog.set(String(shop.id),shop));shops=[...catalog.values()];
  currentResults=new Set(dcShops.map(shop=>String(shop.id)));
}

function loadState(){
  const defaults={saved:[],planned:[],visits:[],profile:{name:"Coffee Explorer",home:"Washington, DC",favorite:"Still deciding"}};
  try{
    const stored={...defaults,...JSON.parse(localStorage.getItem("coffee-passport"))};
    const existingIds=new Set(stored.visits.map(visit=>String(visit.shopId)));
    const migrated=stored.planned.filter(entry=>!existingIds.has(String(entry.shopId??entry))).map((entry,index)=>({
      shopId:entry.shopId??entry,
      date:entry.addedAt||new Date().toISOString(),
      reasons:[],
      mood:entry.mood||"",
      occasion:entry.occasion||"",
      rating:entry.rating||0,
      note:entry.note||"",
      color:stampColors[index%stampColors.length]
    }));
    stored.visits=[...stored.visits,...migrated];
    stored.planned=[];
    return stored;
  }catch{return defaults}
}
function loadDiscovered(){try{return JSON.parse(localStorage.getItem("coffee-passport-discovered"))||[]}catch{return []}}
function saveDiscovered(){localStorage.setItem("coffee-passport-discovered",JSON.stringify(shops.filter(shop=>shop.live)))}
function saveState(){localStorage.setItem("coffee-passport",JSON.stringify(state))}
function shopById(id){return shops.find(shop=>String(shop.id)===String(id))}
function showToast(message){const el=document.querySelector("#toast");el.textContent=message;el.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove("show"),1800)}

function renderMoods(){
  const select=document.querySelector("#hero-mood-filter");select.innerHTML=moods.map(([name,icon])=>`<option value="${name}" ${name===selectedMood?"selected":""}>${icon} ${name}</option>`).join("");
  select.onchange=()=>{selectedMood=select.value;visibleResults=9;renderMoods();renderShops();renderMap()};
}
function score(shop){
  const visits=state.visits.flatMap(visit=>visit.reasons||[]);
  const tasteScore=shop.tags.reduce((sum,tag)=>sum+visits.filter(reason=>reason===tag).length,0);
  return 88+tasteScore*2+(selectedMood!=="All moods"&&shop.moods.includes(selectedMood)?8:0);
}
function renderShops(){
  const minimumRating=Number(document.querySelector("#rating-filter").value||0);
  const sort=document.querySelector("#sort-filter").value||"distance";
  const filtered=shops.filter(shop=>(!currentResults||currentResults.has(String(shop.id)))&&(selectedMood==="All moods"||shop.moods.includes(selectedMood))&&(!minimumRating||shop.rating>=minimumRating)).sort((a,b)=>{
    if(sort==="rating")return (b.rating||0)-(a.rating||0);
    if(sort==="newest")return (b.discoveredAt||0)-(a.discoveredAt||0);
    if(sort==="match")return score(b)-score(a);
    return (a.distance??999)-(b.distance??999);
  });
  filteredShopIds=filtered.map(shop=>String(shop.id));
  const visible=filtered.slice(0,visibleResults);
  document.querySelector("#shop-grid").innerHTML=visible.map(shop=>`
    <article class="shop-card">
      <div class="shop-art" style="--art:${shop.art}">
        <span class="shop-city">${shop.city} · ${shop.area}</span>
        <button class="save ${state.saved.includes(shop.id)?"active":""}" data-save="${shop.id}" aria-label="Save ${shop.name}">${state.saved.includes(shop.id)?"♥":"♡"}</button>
      </div>
      <div class="shop-body">
        <div class="shop-meta"><span>${shop.rating?`★ ${shop.rating}`:"No public rating"}</span><span>${shop.distance!=null?`${shop.distance.toFixed(1)} mi`:(shop.price||"")}</span></div>
        <h3>${shop.name}</h3><p>${shop.description}</p>
        <div class="tags">${shop.tags.map(tag=>`<span class="tag">${tag}</span>`).join("")}</div>
        <div class="card-actions"><span class="match">${Math.min(score(shop),99)}% your match</span><button class="details-button" data-details="${shop.id}">See why →</button></div>
      </div>
    </article>`).join("")+`${visible.length<filtered.length?`<button class="load-more" id="load-more">Load more places <span>${filtered.length-visible.length} remaining</span></button>`:""}`;
  if(document.querySelector("#load-more"))document.querySelector("#load-more").onclick=()=>{visibleResults+=9;renderShops();renderMap()};
  renderMapResults(filtered);
  bindShopButtons();
}
function renderMapResults(results){
  const visible=results.slice(0,visibleResults);
  document.querySelector("#map-results").innerHTML=visible.map(shop=>`
    <article class="map-result-card ${String(selectedShopId)===String(shop.id)?"active":""}">
      <button class="result-main" data-highlight="${shop.id}">
      <span>${shop.distance!=null?`${shop.distance.toFixed(1)} mi away`:shop.city}</span>
      <strong>${shop.name}</strong>
      <small>${shop.rating?`★ ${shop.rating}`:"No public rating"} · ${shop.area}</small>
      </button>
      <div class="result-actions"><button data-passport-entry="${shop.id}" class="${hasPassportEntry(shop.id)?"active":""}">${hasPassportEntry(shop.id)?"In passport":"Add to passport"}</button><button data-save="${shop.id}" class="${state.saved.includes(shop.id)?"active":""}">${state.saved.includes(shop.id)?"Saved":"Save"}</button></div>
    </article>`).join("")+`${visible.length<results.length?`<button class="map-load-more" id="map-load-more"><strong>Load more</strong><span>${results.length-visible.length} places left</span></button>`:""}`;
  document.querySelectorAll("[data-highlight]").forEach(button=>button.onclick=()=>highlightShop(button.dataset.highlight));
  document.querySelectorAll("[data-passport-entry]").forEach(button=>button.onclick=()=>openPassportEntry(button.dataset.passportEntry));
  document.querySelectorAll("#map-results [data-save]").forEach(button=>button.onclick=()=>toggleSave(shopById(button.dataset.save).id));
  if(document.querySelector("#map-load-more"))document.querySelector("#map-load-more").onclick=()=>{visibleResults+=9;renderShops();renderMap()};
  document.querySelector("#results-title").textContent=resultTitle;
  document.querySelector("#results-count").textContent=`${visible.length} of ${results.length}`;
}
function highlightShop(id){
  const shop=shopById(id);selectedShopId=shop.id;renderShops();
  document.querySelector(`[data-highlight="${CSS.escape(String(shop.id))}"]`)?.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"});
  if(map){
    const marker=mapMarkers.find(item=>String(item.shopId)===String(shop.id));
    const target=map.project([shop.lat,shop.lng],16).add([0,70]);
    map.setView(map.unproject(target,16),16,{animate:true});
    if(marker)setTimeout(()=>marker.marker.openPopup(),300);
  }
}
function bindShopButtons(){
  document.querySelectorAll("[data-save]").forEach(button=>button.onclick=event=>{event.stopPropagation();toggleSave(shopById(button.dataset.save).id)});
  document.querySelectorAll("[data-details]").forEach(button=>button.onclick=()=>openShop(button.dataset.details));
}
function toggleSave(id){
  state.saved=state.saved.some(saved=>String(saved)===String(id))?state.saved.filter(saved=>String(saved)!==String(id)):[...state.saved,id];
  saveState();renderAll();showToast(state.saved.includes(id)?"Saved for later":"Removed from saved");
}
function hasPassportEntry(id){return state.visits.some(visit=>String(visit.shopId)===String(id))}
function openPassportEntry(id){
  currentShop=shopById(id);const existing=[...state.visits].reverse().find(visit=>String(visit.shopId)===String(id));
  document.querySelector("#passport-entry-title").textContent=`Add ${currentShop.name}`;
  document.querySelector("#entry-mood").innerHTML=moods.slice(1).map(([name])=>`<option ${existing?.mood===name?"selected":""}>${name}</option>`).join("");
  document.querySelector("#entry-occasion").value=existing?.occasion||"Coffee date";
  document.querySelector("#entry-note").value=existing?.note||"";
  entryRating=existing?.rating||0;
  document.querySelector("#entry-rating-options").innerHTML=[1,2,3,4,5].map(rating=>`<button type="button" data-entry-rating="${rating}" class="${rating<=entryRating?"active":""}">★</button>`).join("");
  document.querySelectorAll("[data-entry-rating]").forEach(button=>button.onclick=()=>{entryRating=Number(button.dataset.entryRating);document.querySelectorAll("[data-entry-rating]").forEach(item=>item.classList.toggle("active",Number(item.dataset.entryRating)<=entryRating))});
  document.querySelector("#passport-entry-dialog").showModal();
}
function submitPassportEntry(event){
  event.preventDefault();if(!entryRating){showToast("Add a rating");return}
  const existingIndex=state.visits.findLastIndex(visit=>String(visit.shopId)===String(currentShop.id));
  const entry={shopId:currentShop.id,date:existingIndex>=0?state.visits[existingIndex].date:new Date().toISOString(),reasons:existingIndex>=0?state.visits[existingIndex].reasons||[]:[],mood:document.querySelector("#entry-mood").value,occasion:document.querySelector("#entry-occasion").value,rating:entryRating,note:document.querySelector("#entry-note").value.trim(),color:existingIndex>=0?state.visits[existingIndex].color:stampColors[state.visits.length%stampColors.length]};
  if(existingIndex>=0)state.visits[existingIndex]=entry;else state.visits.push(entry);
  saveState();document.querySelector("#passport-entry-dialog").close();renderAll();showToast(existingIndex>=0?"Passport stamp updated":"Added to passport");
}
function haversineMiles(lat1,lng1,lat2,lng2){
  const toRad=value=>value*Math.PI/180;const radius=3958.8;const dLat=toRad(lat2-lat1);const dLng=toRad(lng2-lng1);
  const a=Math.sin(dLat/2)**2+Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLng/2)**2;
  return 2*radius*Math.asin(Math.sqrt(a));
}
async function discover(event){
  event.preventDefault();
  const query=document.querySelector("#hero-location-query").value.trim();const status=document.querySelector("#discovery-status");
  if(!query)return;
  setLoading(true);
  try{
    const places=selectedPlace&&selectedPlace.query===query?[selectedPlace]:await geocode(query,1);
    if(!places.length)throw new Error("Location not found.");
    searchCenter={lat:Number(places[0].lat),lng:Number(places[0].lon),label:places[0].display_name};
    const miles=Number(document.querySelector("#hero-distance-filter").value);const radius=Math.round(miles*1609.34);
    const overpass=`[out:json][timeout:25];(node[amenity=cafe](around:${radius},${searchCenter.lat},${searchCenter.lng});way[amenity=cafe](around:${radius},${searchCenter.lat},${searchCenter.lng});relation[amenity=cafe](around:${radius},${searchCenter.lat},${searchCenter.lng}););out center tags;`;
    const response=await fetch("https://overpass-api.de/api/interpreter",{method:"POST",body:overpass});
    const data=await response.json();
    const live=data.elements.map(element=>normalizeLiveShop(element,searchCenter)).filter(Boolean).sort((a,b)=>a.distance-b.distance).slice(0,60);
    const nearbyStarter=starterShops.map(shop=>({...shop,distance:haversineMiles(searchCenter.lat,searchCenter.lng,shop.lat,shop.lng)})).filter(shop=>shop.distance<=miles);
    const catalog=new Map(shops.map(shop=>[String(shop.id),shop]));[...nearbyStarter,...live].forEach(shop=>catalog.set(String(shop.id),shop));shops=[...catalog.values()];
    currentResults=new Set([...nearbyStarter,...live].map(shop=>String(shop.id)));
    resultTitle=`Coffee shops near ${places[0].display_name.split(",").slice(0,2).join(",")}`;
    visibleResults=9;selectedShopId=null;saveDiscovered();renderAll();map.setView([searchCenter.lat,searchCenter.lng],13);
    status.textContent=`Found ${live.length} real cafés near ${places[0].display_name.split(",").slice(0,2).join(",")}. Public ratings are rarely included in OpenStreetMap.`;
  }catch(error){status.textContent=`Search failed: ${error.message}`}
  finally{setLoading(false)}
}
function setLoading(isLoading){
  document.querySelector("#search-loading").classList.toggle("show",isLoading);
  document.querySelector("#hero-discovery-form button[type='submit']").disabled=isLoading;
}
async function geocode(query,limit=6){
  const normalized=normalizeAddress(query);
  const response=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=${limit}&addressdetails=1&countrycodes=us&q=${encodeURIComponent(normalized)}`,{headers:{"Accept-Language":"en"}});
  return response.json();
}
async function autocompletePlaces(query,limit=6){
  const normalized=normalizeAddress(query);
  const [photonResult,nominatimResult]=await Promise.allSettled([
    fetch(`https://photon.komoot.io/api/?limit=${limit}&lang=en&q=${encodeURIComponent(normalized)}`).then(response=>response.json()),
    geocode(query,limit),
  ]);
  const data=photonResult.status==="fulfilled"?photonResult.value:{features:[]};
  const nominatimPlaces=nominatimResult.status==="fulfilled"?nominatimResult.value:[];
  const photonPlaces=(data.features||[]).map(feature=>{
    const properties=feature.properties;const parts=[properties.name,properties.street,properties.city,properties.state,properties.country].filter(Boolean);
    return {lat:feature.geometry.coordinates[1],lon:feature.geometry.coordinates[0],name:properties.name||properties.street||properties.city,display_name:[...new Set(parts)].join(", ")};
  });
  const combined=[...nominatimPlaces,...photonPlaces];
  return combined.filter((place,index)=>combined.findIndex(other=>Math.abs(Number(other.lat)-Number(place.lat))<0.0001&&Math.abs(Number(other.lon)-Number(place.lon))<0.0001)===index).slice(0,limit);
}
function normalizeAddress(query){
  if(!/^\s*\d/.test(query))return query;
  return query
    .replace(/\bst\b\.?/gi,"Street")
    .replace(/\bave\b\.?/gi,"Avenue")
    .replace(/\brd\b\.?/gi,"Road")
    .replace(/\bblvd\b\.?/gi,"Boulevard")
    .replace(/\bnw\b\.?/gi,"Northwest")
    .replace(/\bne\b\.?/gi,"Northeast")
    .replace(/\bsw\b\.?/gi,"Southwest")
    .replace(/\bse\b\.?/gi,"Southeast")
    .replace(/\bdc\b\.?/gi,"District of Columbia");
}
function setupAutocomplete(){
  const input=document.querySelector("#hero-location-query");const list=document.querySelector("#hero-location-suggestions");
  input.addEventListener("input",()=>{
    selectedPlace=null;clearTimeout(suggestionTimer);const query=input.value.trim();
    if(query.length<3){list.classList.remove("show");list.innerHTML="";return}
    suggestionTimer=setTimeout(async()=>{
      const requestId=++suggestionRequest;
      try{
        const places=await autocompletePlaces(query,5);
        if(requestId!==suggestionRequest||input.value.trim()!==query)return;
        list.innerHTML=places.map(place=>`<button type="button" data-lat="${place.lat}" data-lon="${place.lon}" data-name="${escapeHtml(place.display_name)}"><strong>${escapeHtml(place.name||place.display_name.split(",")[0])}</strong><span>${escapeHtml(place.display_name)}</span></button>`).join("");
        list.classList.toggle("show",places.length>0);
        list.querySelectorAll("button").forEach(button=>button.onclick=()=>{
          selectedPlace={lat:button.dataset.lat,lon:button.dataset.lon,display_name:button.dataset.name,query:button.dataset.name};
          input.value=button.dataset.name;list.classList.remove("show");
        });
      }catch{if(requestId===suggestionRequest)list.classList.remove("show")}
    },450);
  });
  document.addEventListener("click",event=>{if(!event.target.closest(".location-search"))list.classList.remove("show")});
}
function escapeHtml(value){
  return String(value).replace(/[&<>"']/g,character=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[character]));
}
function osmYes(value){return ["yes","designated","customers","permissive","only"].includes(String(value||"").toLowerCase())}
function inferLiveShop(tags){
  const text=[tags.name,tags.description,tags.cuisine,tags["brand"],tags["operator"],tags["shop"],tags["amenity"]].filter(Boolean).join(" ").toLowerCase();
  const cuisine=String(tags.cuisine||"").toLowerCase();
  const hasOutdoor=osmYes(tags.outdoor_seating)||/\b(patio|terrace|garden|rooftop|courtyard|outdoor)\b/.test(text);
  const hasWifi=["wlan","yes","free"].includes(String(tags.internet_access||"").toLowerCase())||/\b(wifi|wi-fi|laptop|cowork|workspaces?)\b/.test(text);
  const hasSeating=osmYes(tags.seating)||osmYes(tags.indoor_seating)||hasOutdoor;
  const isTakeaway=osmYes(tags.takeaway)||osmYes(tags.drive_through)||/\b(takeaway|takeout|grab.?and.?go|espresso bar)\b/.test(text);
  const hasTreats=/bakery|pastr|dessert|cake|chocolate|ice_cream|waffle|donut|brunch/.test(`${cuisine} ${text}`);
  const isSpecialty=/specialty|roaster|roastery|pour.?over|single.?origin|third.?wave|tasting/.test(text);
  const isQuiet=/quiet|calm|book|library|reading/.test(text);
  const isDateLike=hasSeating||hasOutdoor||hasTreats||/restaurant|brunch|wine|cocktail/.test(`${cuisine} ${text}`);
  const inferredMoods=new Set(["Something new"]);
  if(hasOutdoor)inferredMoods.add("Sunny patio");
  if(hasWifi)inferredMoods.add("Get things done");
  if(isQuiet||(hasSeating&&!isTakeaway))inferredMoods.add("Quiet reading");
  if(isDateLike)inferredMoods.add("Coffee date");
  if(hasTreats||isSpecialty)inferredMoods.add("Treat myself");
  if(isTakeaway||!hasSeating)inferredMoods.add("Quick espresso");
  const inferredTags=["coffee",hasOutdoor?"outdoor":null,hasWifi?"work":null,isTakeaway?"takeaway":null,hasTreats?"pastries":null,isSpecialty?"specialty":null,hasSeating?"seating":null].filter(Boolean);
  return {moods:[...inferredMoods],tags:inferredTags};
}
function normalizeLiveShop(element,center){
  const tags=element.tags||{};const lat=element.lat??element.center?.lat;const lng=element.lon??element.center?.lon;if(!lat||!lng||!tags.name)return null;
  const city=tags["addr:city"]||tags["addr:suburb"]||"Nearby";const area=tags["addr:street"]||tags["addr:neighbourhood"]||"Coffee shop";
  const inferred=inferLiveShop(tags);
  return {id:`osm-${element.type}-${element.id}`,live:true,discoveredAt:Date.now(),name:tags.name,city,area,lat,lng,distance:haversineMiles(center.lat,center.lng,lat,lng),rating:Number(tags.rating)||null,price:tags["payment:cash"]==="no"?"Card only":"",description:tags.description||`A real nearby café found through OpenStreetMap${tags.cuisine?` serving ${tags.cuisine}`:""}.`,tags:inferred.tags,moods:inferred.moods,art:"linear-gradient(135deg,#765140,#c59a73)"};
}
function openShop(id){
  currentShop=shopById(id);const visited=state.visits.some(visit=>visit.shopId===currentShop.id);
  document.querySelector("#dialog-content").innerHTML=`
    <div class="dialog-hero" style="--art:${currentShop.art}"><p>${currentShop.city} · ${currentShop.area}</p></div>
    <div class="dialog-body"><p class="eyebrow brown">${Math.min(score(currentShop),99)}% personal match</p><h2>${currentShop.name}</h2><p>${currentShop.description}</p>
    <div class="tags">${currentShop.tags.map(tag=>`<span class="tag">${tag}</span>`).join("")}</div>
    <div class="dialog-actions"><button class="primary" id="dialog-plan">${hasPassportEntry(currentShop.id)?"Edit passport stamp":"Add to passport"}</button><button class="secondary-save" id="dialog-save">${state.saved.includes(currentShop.id)?"Saved ♥":"Save"}</button><a class="maps-link" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=${currentShop.lat},${currentShop.lng}">Open in Google Maps ↗</a></div></div>`;
  document.querySelector("#dialog-plan").onclick=()=>{document.querySelector("#shop-dialog").close();openPassportEntry(currentShop.id)};
  document.querySelector("#dialog-save").onclick=()=>{toggleSave(currentShop.id);document.querySelector("#shop-dialog").close()};
  document.querySelector("#shop-dialog").showModal();
}
function openCheckin(){
  selectedReasons=[];visitRating=0;document.querySelector("#visit-note").value="";document.querySelector("#checkin-title").textContent=`What would bring you back to ${currentShop.name}?`;
  document.querySelector("#return-options").innerHTML=returnReasons.map(([key,label])=>`<button type="button" class="return-option" data-reason="${key}">${label}</button>`).join("");
  document.querySelectorAll("[data-reason]").forEach(button=>button.onclick=()=>{const key=button.dataset.reason;selectedReasons=selectedReasons.includes(key)?selectedReasons.filter(x=>x!==key):[...selectedReasons,key];button.classList.toggle("active")});
  document.querySelector("#rating-options").innerHTML=[1,2,3,4,5].map(rating=>`<button type="button" data-visit-rating="${rating}">★</button>`).join("");
  document.querySelectorAll("[data-visit-rating]").forEach(button=>button.onclick=()=>{visitRating=Number(button.dataset.visitRating);document.querySelectorAll("[data-visit-rating]").forEach(item=>item.classList.toggle("active",Number(item.dataset.visitRating)<=visitRating))});
  document.querySelector("#checkin-dialog").showModal();
}
function submitCheckin(event){
  event.preventDefault();if(!selectedReasons.length){showToast("Choose at least one reason");return}if(!visitRating){showToast("Add your rating");return}
  state.visits.push({shopId:currentShop.id,date:new Date().toISOString(),reasons:selectedReasons,rating:visitRating,note:document.querySelector("#visit-note").value.trim(),color:stampColors[state.visits.length%stampColors.length]});
  saveState();document.querySelector("#checkin-dialog").close();renderAll();showToast("Passport stamped");
}
function stampColor(visit,index){return visit.color||stampColors[index%stampColors.length]}
function stampDate(visit){return new Date(visit.date).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
function renderMap(){
  if(!window.L){document.querySelector("#map-fallback").textContent="Map library failed to load.";return}
  if(!map){
    map=L.map("real-map",{zoomControl:false}).setView([38.9072,-77.0369],11);
    L.control.zoom({position:"bottomright"}).addTo(map);
    const editorial=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"&copy; OpenStreetMap"});
    const fallback=L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",{subdomains:"abcd",maxZoom:20,attribution:"&copy; OpenStreetMap &copy; CARTO"});
    editorial.on("tileerror",()=>{if(!map.hasLayer(fallback))fallback.addTo(map)});
    editorial.addTo(map);
    map.whenReady(()=>document.querySelector("#map-fallback").hidden=true);
  }
  mapMarkers.forEach(item=>item.marker.remove());mapMarkers=[];
  const visits=[...state.visits].reverse();
  const showVisited=document.querySelector("#show-visited").checked;
  const visitedIds=new Set(showVisited?visits.map(visit=>String(visit.shopId)):[]);
  const loadedIds=filteredShopIds.length?new Set(filteredShopIds.slice(0,visibleResults)):null;
  shops.filter(shop=>!loadedIds||loadedIds.has(String(shop.id))||visitedIds.has(String(shop.id))).forEach((shop)=>{
    const visitIndex=visits.findIndex(visit=>visit.shopId===shop.id);
    const visit=visits[visitIndex];
    const color=visit?stampColor(visit,visitIndex):"#7b716b";
    const icon=L.divIcon({className:`coffee-map-pin ${visit?"visited":"unvisited"}`,html:`<span style="--pin:${color}">☕</span>`,iconSize:[42,50],iconAnchor:[21,45]});
    const marker=L.marker([shop.lat,shop.lng],{icon}).addTo(map).bindPopup(`<strong>${shop.name}</strong><br>${visit?stampDate(visit):"Not stamped yet"}<br><small>${shop.area}, ${shop.city}</small>`,{autoPan:false});
    marker.on("click",()=>highlightShop(shop.id));mapMarkers.push({shopId:shop.id,marker});
  });
  if(visits.length){
    const bounds=L.latLngBounds(visits.map(visit=>{const shop=shopById(visit.shopId);return [shop.lat,shop.lng]}));
    map.fitBounds(bounds.pad(.35),{maxZoom:13});
  }else if(searchCenter)map.setView([searchCenter.lat,searchCenter.lng],12);else map.setView([38.9072,-77.0369],12);
  setTimeout(()=>map.invalidateSize(),0);
}
function renderBook(){
  const visits=[...state.visits].reverse();
  passportPage=Math.max(0,Math.min(passportPage,visits.length));
  if(passportPage===0){
    const initials=state.profile.name.split(" ").map(part=>part[0]).join("").slice(0,2).toUpperCase();
    document.querySelector("#passport-page").innerHTML=`
      <div class="profile-page">
        <div class="passport-page-head"><span>United Cafés Passport</span><strong>Profile</strong></div>
        <div class="profile-photo">${initials||"CP"}</div>
        <div class="profile-fields">
          <label>Name<input id="profile-name" value="${state.profile.name}"></label>
          <label>Home base<input id="profile-home" value="${state.profile.home}"></label>
          <label>Favorite drink<input id="profile-favorite" value="${state.profile.favorite}"></label>
        </div>
        <div class="profile-meta"><span>Visits <strong>${state.visits.length}</strong></span><span>Saved <strong>${state.saved.length}</strong></span></div>
        <button class="passport-save" id="save-profile">Update profile</button>
      </div>`;
    document.querySelector("#save-profile").onclick=()=>{state.profile={name:document.querySelector("#profile-name").value.trim()||"Coffee Explorer",home:document.querySelector("#profile-home").value.trim()||"Washington, DC",favorite:document.querySelector("#profile-favorite").value.trim()||"Still deciding"};saveState();renderBook();showToast("Passport profile updated")};
  }else{
    const visit=visits[passportPage-1];const shop=shopById(visit.shopId);
    document.querySelector("#passport-page").innerHTML=`
      <button class="visit-passport-page" style="--stamp:${stampColor(visit,passportPage-1)}" data-details="${shop.id}">
        <div class="passport-page-head"><span>Coffee entry ${String(passportPage).padStart(2,"0")}</span><strong>${stampDate(visit)}</strong></div>
        <div class="passport-visit-stamp"><span>Visited</span><strong>${shop.city}</strong></div>
        <p class="eyebrow brown">${shop.area}</p><h2>${shop.name}</h2>
        <div class="passport-rating">${"★".repeat(visit.rating||0)}${"☆".repeat(5-(visit.rating||0))}</div><div class="tags">${visit.reasons.map(reason=>`<span class="tag">${reason}</span>`).join("")}</div>
        <p class="passport-note">${visit.note||"A coffee memory collected along the way."}</p>
        <small>Tap this page to open place details</small>
      </button>`;
    bindShopButtons();
  }
  document.querySelector("#page-number").textContent=`Page ${passportPage+1} of ${visits.length+1}`;
  document.querySelector("#previous-page").disabled=passportPage===0;
  document.querySelector("#next-page").disabled=passportPage===visits.length;
}
function renderPassport(){
  const sort=document.querySelector("#passport-sort")?.value||"newest";
  const recent=[...state.visits].map((visit,index)=>({...visit,index})).sort((a,b)=>{
    if(sort==="oldest")return new Date(a.date)-new Date(b.date);
    if(sort==="rating")return (b.rating||0)-(a.rating||0);
    if(sort==="name")return shopById(a.shopId).name.localeCompare(shopById(b.shopId).name);
    return new Date(b.date)-new Date(a.date);
  });
  document.querySelector("#stamps").innerHTML=recent.length?recent.map((visit,index)=>{const shop=shopById(visit.shopId);return `<article class="stamp-page" style="--stamp:${stampColor(visit,index)};--rotation:${index%2?"2deg":"-2deg"}"><button class="stamp-main" data-details="${shop.id}"><span>${stampDate(visit)}</span><strong>${shop.name}</strong>${visit.mood||visit.occasion?`<em>${[visit.mood,visit.occasion].filter(Boolean).join(" · ")}</em>`:""}<small>${shop.area} · ${shop.city}</small>${visit.note?`<p>${visit.note}</p>`:""}</button><div class="stamp-actions"><div class="self-rating" data-visit-index="${visit.index}">${[1,2,3,4,5].map(rating=>`<button data-rate="${rating}" class="${rating<=(visit.rating||0)?"active":""}">★</button>`).join("")}</div><button class="remove-passport" data-remove-visit="${visit.index}">Remove</button></div></article>`}).join(""):`<div class="empty-stamp">Your first stamp<br />is waiting</div><div class="empty-stamp">A future favorite</div><div class="empty-stamp">Somewhere new</div>`;
  bindShopButtons();
  document.querySelectorAll("[data-remove-visit]").forEach(button=>button.onclick=()=>removeVisit(Number(button.dataset.removeVisit)));
  document.querySelectorAll(".self-rating [data-rate]").forEach(button=>button.onclick=()=>updateVisitRating(Number(button.closest(".self-rating").dataset.visitIndex),Number(button.dataset.rate)));
  const counts=Object.fromEntries(returnReasons.map(([key])=>[key,state.visits.flatMap(v=>v.reasons||[]).filter(r=>r===key).length]));
  const max=Math.max(...Object.values(counts),1);const favorite=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
  document.querySelector("#taste-title").textContent=state.visits.length?`${returnReasons.find(x=>x[0]===favorite[0])[1]} person`:"Still brewing";
  document.querySelector("#taste-copy").textContent=state.visits.length?`Your recommendations now lean toward places known for ${favorite[0]}.`:"Check in somewhere and tell us what you would return for.";
  document.querySelector("#taste-bars").innerHTML=Object.entries(counts).map(([key,value])=>`<div class="taste-bar"><label><span>${key}</span><span>${value}</span></label><div class="bar"><span style="width:${value/max*100}%"></span></div></div>`).join("");
}
function updateVisitRating(index,rating){state.visits[index].rating=rating;saveState();renderPassport();showToast("Rating updated")}
function removeVisit(index){if(!window.confirm("Remove this visited stamp from your passport?"))return;state.visits.splice(index,1);saveState();renderAll();showToast("Removed from passport")}
function renderSaved(){
  const saved=state.saved.map(shopById);
  document.querySelector("#saved-list").innerHTML=saved.length?saved.map(shop=>`<div class="saved-row"><div class="saved-icon" style="--art:${shop.art}">☕</div><div><h3>${shop.name}</h3><p>${shop.area} · ${shop.city}</p></div><button data-details="${shop.id}">Details</button><button class="remove" data-save="${shop.id}">Remove</button></div>`).join(""):`<div class="empty-saved">Save a place when it catches your eye. It will wait here for the right day.</div>`;
  bindShopButtons();
}
function renderStats(){
}
function renderAll(){renderShops();renderMap();renderPassport();renderSaved();renderStats()}
function surprise(){
  openShop(shops[Math.floor(Math.random()*shops.length)].id);
}
function previewStamps(){
  if(state.visits.length&&!window.confirm("Replace current passport visits with sample stamps?"))return;
  state.visits=[
    {shopId:2,date:"2026-03-14T12:00:00.000Z",reasons:["coffee","atmosphere"],rating:5,note:"Warm, memorable, and different from the usual.",color:stampColors[0]},
    {shopId:4,date:"2026-04-27T12:00:00.000Z",reasons:["pastries","date"],rating:5,note:"The kind of place that makes a whole afternoon feel planned.",color:stampColors[1]},
    {shopId:3,date:"2026-05-19T12:00:00.000Z",reasons:["reading","coffee"],rating:4,note:"Quiet enough to stay longer than expected.",color:stampColors[2]},
  ];
  saveState();renderAll();showToast("Sample passport stamps added");
}
function showView(view){
  currentView=view;document.querySelector("#home-view").classList.toggle("view-hidden",view!=="home");document.querySelector("#passport-view").classList.toggle("view-hidden",view!=="passport");
  document.body.classList.toggle("passport-mode",view==="passport");
  document.querySelectorAll("[data-view-link]").forEach(button=>button.classList.toggle("active",button.dataset.viewLink===view));
  if(view==="home")setTimeout(()=>map?.invalidateSize(),0);else renderPassport();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-scroll]").forEach(button=>button.onclick=()=>document.querySelector(`#${button.dataset.scroll}`).scrollIntoView());
document.querySelectorAll(".dialog-close").forEach(button=>button.onclick=()=>button.closest("dialog").close());
document.querySelector("#checkin-form").onsubmit=submitCheckin;
document.querySelector("#passport-entry-form").onsubmit=submitPassportEntry;
document.querySelector("#hero-discovery-form").onsubmit=discover;
document.querySelector("#rating-filter").onchange=renderShops;
document.querySelector("#sort-filter").onchange=renderShops;
document.querySelector("#hero-distance-filter").onchange=event=>{visibleResults=9;discover({preventDefault(){}})};
document.querySelector("#show-visited").onchange=()=>renderMap();
document.querySelector("#passport-sort").onchange=renderPassport;
document.querySelectorAll("[data-view-link]").forEach(button=>button.onclick=()=>showView(button.dataset.viewLink));
initializeDC();setupAutocomplete();renderMoods();renderAll();
