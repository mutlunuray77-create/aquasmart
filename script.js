// Sekme geçişleri
const navBtns = document.querySelectorAll(".nav-btn");
const tabs = document.querySelectorAll(".tab-content");
const pageTitle = document.getElementById("page-title");
const pageSubtitle = document.getElementById("page-subtitle");

const tabMeta = {
  dashboard: {
    title: "Genel Bakış",
    subtitle:
      "Sürdürülebilir Şehirler, Akıllı Tarım ve Su Yönetimi canlı karar destek paneli",
  },
  irrigation: {
    title: "Akıllı Sulama Kontrolü",
    subtitle:
      "Toprak nemi ve hava durumu verisine göre çalışan otomatik vana karar motoru",
  },
  water: {
    title: "Su Yönetimi & Kaçak Takibi",
    subtitle:
      "Yağmur suyu hasadı, gri su geri dönüşümü ve şebeke sızıntı erken uyarı sistemi",
  },
  calculator: {
    title: "Nasıl Çalışır & Etki Hesaplayıcı",
    subtitle:
      "Bilgisayar mühendisliği sistem mimarisi ve yıllık su/maliyet tasarrufu analizi",
  },
};

navBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.getAttribute("data-tab");
    navBtns.forEach((b) => b.classList.remove("active"));
    tabs.forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${target}`).classList.add("active");
    pageTitle.textContent = tabMeta[target].title;
    pageSubtitle.textContent = tabMeta[target].subtitle;
  });
});

// Haftalık grafik verisi
const weeklyData = [
  { day: "Pzt", trad: 620, smart: 380 },
  { day: "Sal", trad: 600, smart: 340 },
  { day: "Çar", trad: 640, smart: 410 },
  { day: "Per", trad: 610, smart: 360 },
  { day: "Cum", trad: 630, smart: 290 },
  { day: "Cmt", trad: 650, smart: 310 },
  { day: "Paz", trad: 620, smart: 280 },
];

const chartEl = document.getElementById("weekly-chart");
weeklyData.forEach((d) => {
  const tradHeight = Math.round((d.trad / 700) * 140);
  const smartHeight = Math.round((d.smart / 700) * 140);
  chartEl.innerHTML += `
    <div class="bar-group">
      <div class="bars">
        <div class="bar gray" style="height:${tradHeight}px" title="Geleneksel: ${d.trad} L"></div>
        <div class="bar teal" style="height:${smartHeight}px" title="AquaSmart: ${d.smart} L"></div>
      </div>
      <span class="bar-label">${d.day}</span>
    </div>
  `;
});

// Canlı sistem günlüğü
const logList = document.getElementById("log-list");
function addLog(message) {
  const now = new Date();
  const time = now.toTimeString().slice(0, 5);
  const li = document.createElement("li");
  li.innerHTML = `<span>${message}</span><span class="log-time">${time}</span>`;
  logList.prepend(li);
  if (logList.children.length > 6) {
    logList.removeChild(logList.lastChild);
  }
}

addLog("Yağış tahmini %80 olarak güncellendi, sulama ertelendi.");
addLog("Sera Bölgesi A toprak nemi %42 ölçüldü (Optimum).");
addLog("Yağmur suyu deposu %74 doluluk seviyesinde.");

// İnteraktif Karar Motoru
const moistureSlider = document.getElementById("moisture-slider");
const rainSlider = document.getElementById("rain-slider");
const moistureVal = document.getElementById("moisture-val");
const rainVal = document.getElementById("rain-val");
const weatherBadge = document.getElementById("weather-badge");
const statMoisture = document.getElementById("stat-moisture");
const statValves = document.getElementById("stat-valves");
const statValvesSub = document.getElementById("stat-valves-sub");
const mainBanner = document.getElementById("main-decision-banner");
const decisionBox = document.getElementById("decision-box");
const decisionTitle = document.getElementById("decision-title");
const decisionDesc = document.getElementById("decision-desc");
const zoneAStatus = document.getElementById("zone-a-status");

function updateDecisionEngine(logChange = false) {
  const moisture = Number(moistureSlider.value);
  const rain = Number(rainSlider.value);

  moistureVal.textContent = `%${moisture}`;
  rainVal.textContent = `%${rain}`;
  statMoisture.textContent = `%${moisture}`;
  weatherBadge.textContent =
    rain >= 50 ? `🌧️ Yarın: %${rain} Yağış` : `☀️ Yarın: %${rain} Yağış`;

  const shouldWater = moisture < 35 && rain < 60;

  if (shouldWater) {
    decisionBox.classList.add("watering");
    mainBanner.classList.add("active-watering");
    decisionTitle.textContent = "Otomatik Sulama Başlatıldı";
    decisionDesc.textContent = `Toprak nemi (%${moisture}) eşik değerin altında ve yağış ihtimali (%${rain}) düşük. Sera Bölgesi A vanası açıldı.`;
    mainBanner.innerHTML = `<strong>Anlık Karar Motoru:</strong> Toprak nemi %${moisture} seviyesine düştü ve yağış beklenmiyor. Sera Bölgesi A vanası otomatik açıldı.`;
    zoneAStatus.textContent = "Açık (Sulanıyor)";
    zoneAStatus.classList.add("open");
    statValves.textContent = "1 / 3";
    statValvesSub.textContent = "Sera Bölgesi A aktif";
    if (logChange)
      addLog(`Nem %${moisture}, yağış %${rain} → Vana A otomatik açıldı.`);
  } else {
    decisionBox.classList.remove("watering");
    mainBanner.classList.remove("active-watering");
    let reason =
      rain >= 60
        ? `Yarın %${rain} yağış beklendiği için gereksiz su tüketimini önlemek amacıyla vana kapalı tutuluyor.`
        : `Toprak nemi (%${moisture}) yeterli seviyede olduğu için sulama başlatılmadı.`;
    decisionTitle.textContent = "Sulama Ertelendi / Beklemede";
    decisionDesc.textContent = reason;
    mainBanner.innerHTML = `<strong>Anlık Karar Motoru:</strong> ${reason}`;
    zoneAStatus.textContent = "Kapalı";
    zoneAStatus.classList.remove("open");
    statValves.textContent = "0 / 3";
    statValvesSub.textContent = "Tüm vanalar kapalı";
    if (logChange)
      addLog(`Nem %${moisture}, yağış %${rain} → Sulama beklemede.`);
  }
}

moistureSlider.addEventListener("change", () => updateDecisionEngine(true));
moistureSlider.addEventListener("input", () => updateDecisionEngine(false));
rainSlider.addEventListener("change", () => updateDecisionEngine(true));
rainSlider.addEventListener("input", () => updateDecisionEngine(false));

// Sızıntı / Kayıp-Kaçak Simülasyonu
const leakBtn = document.getElementById("leak-btn");
const leakBox = document.getElementById("leak-box");
const leakTitle = document.getElementById("leak-title");
const leakDesc = document.getElementById("leak-desc");
const pipeHealthLabel = document.getElementById("pipe-health-label");
const pipeHealthBar = document.getElementById("pipe-health-bar");
let isLeaking = false;

leakBtn.addEventListener("click", () => {
  isLeaking = !isLeaking;
  if (isLeaking) {
    leakBox.classList.add("danger");
    leakTitle.textContent = "⚠️ Anormal Su Akışı Tespit Edildi!";
    leakDesc.textContent =
      "Bölge B hattında basınç 1.4 bar seviyesine düştü. Kayıp-kaçak şüphesiyle ana vana otomatik kısıtlandı.";
    pipeHealthLabel.textContent = "Kritik (1.4 bar)";
    pipeHealthBar.style.width = "38%";
    pipeHealthBar.classList.remove("green");
    pipeHealthBar.classList.add("red");
    leakBtn.textContent = "✅ Hattı Onar / Normale Döndür";
    addLog("UYARI: Bölge B hattında olası sızıntı tespit edildi!");
  } else {
    leakBox.classList.remove("danger");
    leakTitle.textContent = "Tüm Hatlar Normal";
    leakDesc.textContent =
      "Boru hatlarında herhangi bir sızıntı veya beklenmeyen basınç düşüşü algılanmadı.";
    pipeHealthLabel.textContent = "Normal (3.2 bar)";
    pipeHealthBar.style.width = "96%";
    pipeHealthBar.classList.remove("red");
    pipeHealthBar.classList.add("green");
    leakBtn.textContent = "🚨 Bölge B Sızıntı Testini Başlat";
    addLog("Bölge B hattı normale döndü, basınç stabil.");
  }
});

// Yıllık Tasarruf Hesaplayıcı
const areaSlider = document.getElementById("area-slider");
const areaVal = document.getElementById("area-val");
const calcWater = document.getElementById("calc-water");
const calcMoney = document.getElementById("calc-money");
const calcCo2 = document.getElementById("calc-co2");

function updateCalculator() {
  const area = Number(areaSlider.value);
  const waterSaved = area * 146; // m² başına yıllık yaklaşık 146 L tasarruf simülasyonu
  const moneySaved = Math.round(waterSaved * 0.05);
  const co2Saved = Math.round(waterSaved * 0.0003);

  areaVal.textContent = `${area.toLocaleString("tr-TR")} m²`;
  calcWater.textContent = `~${waterSaved.toLocaleString("tr-TR")} L`;
  calcMoney.textContent = `~${moneySaved.toLocaleString("tr-TR")} ₺`;
  calcCo2.textContent = `~${co2Saved.toLocaleString("tr-TR")} kg CO₂`;
}

areaSlider.addEventListener("input", updateCalculator);
updateCalculator();
