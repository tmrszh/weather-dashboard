let map;

document.getElementById("searchBtn").addEventListener("click", loadData);

async function loadData() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return;
  document.getElementById("cityInput").addEventListener("keydown", e => {
  if (e.key === "Enter") loadData();
});


  try {
    document.getElementById("weather").textContent = "Loading...";
    document.getElementById("news").innerHTML = "<li>Loading...</li>";
    document.getElementById("currency").textContent = "Loading...";

    const weather = await fetch(`/api/weather?city=${city}`).then(r => r.json());
    if (weather.error) throw new Error(weather.error);

    const news = await fetch(`/api/news?q=${city}`).then(r => r.json());
    const currency = await fetch(`/api/currency?base=USD`).then(r => r.json());

    renderWeather(weather);
    renderNews(news.articles);
    renderCurrency(currency.rates);
    showMap(weather.coordinates.lat, weather.coordinates.lon);
  } catch (err) {
    document.getElementById("weather").textContent = "City not found.";
    document.getElementById("news").innerHTML = "";
    document.getElementById("currency").textContent = "";
  }
}


function renderWeather(w) {
  document.getElementById("weather").innerHTML = `
    <div style="display:flex; align-items:center; gap:14px;">
      <img 
        src="https://openweathermap.org/img/wn/${w.icon}@2x.png" 
        alt="weather icon"
        width="60"
      />
      <div>
        <div style="font-weight:600; font-size:15px;">
          ${w.city}, ${w.country}
        </div>
        <div style="color:#6b7280; text-transform:capitalize;">
          ${w.description}
        </div>
      </div>
    </div>

    <hr style="margin:12px 0"/>

    <div><strong>Temperature:</strong> ${w.temperature} °C</div>
    <div><strong>Feels like:</strong> ${w.feels_like} °C</div>
    <div><strong>Humidity:</strong> ${w.humidity} %</div>
    <div><strong>Pressure:</strong> ${w.pressure} hPa</div>
    <div><strong>Wind speed:</strong> ${w.wind_speed} m/s</div>
    <div><strong>Rain (last 3h):</strong> ${w.rain_3h} mm</div>
  `;
}



function renderNews(articles) {
  const list = document.getElementById("news");
  list.innerHTML = "";

  articles.forEach(a => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="${a.url}" target="_blank">${a.title}</a>`;
    list.appendChild(li);
  });
}

function renderCurrency(rates) {
  document.getElementById("currency").innerHTML = `
    <div>USD → KZT: ${rates.KZT}</div>
    <div>USD → EUR: ${rates.EUR}</div>
    <div>USD → RUB: ${rates.RUB}</div>
  `;
}

function showMap(lat, lon) {
  if (map) map.remove();

  map = L.map("map").setView([lat, lon], 11);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(map);

  L.marker([lat, lon]).addTo(map);
}
