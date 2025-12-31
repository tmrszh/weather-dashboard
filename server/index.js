import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();
console.log("OPENWEATHER KEY =", process.env.OPENWEATHER_API_KEY);


const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));


app.get("/", (req, res) => {
  res.json({ message: "Server is running" });
});

app.get("/api/weather", async (req, res) => {
  const city = req.query.city;

  if (!city) {
    return res.status(400).json({ error: "City is required" });
  }

  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

    const response = await axios.get(url);
    const data = response.data;

    res.json({
      city: data.name,
      temperature: data.main.temp,
      feels_like: data.main.feels_like,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      wind_speed: data.wind.speed,
      country: data.sys.country,
      coordinates: data.coord,
      rain_3h: data.rain?.["3h"] || 0
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});
app.get("/api/news", async (req, res) => {
  const query = req.query.q || "Kazakhstan";

  try {
    const url = `https://newsapi.org/v2/everything?q=${query}&language=en&apiKey=${process.env.NEWS_API_KEY}`;
    const response = await axios.get(url);

    res.json({
      query,
      articles: response.data.articles.slice(0, 5).map(article => ({
        title: article.title,
        source: article.source.name,
        url: article.url
      }))
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch news" });
  }
});

app.get("/api/currency", async (req, res) => {
  const base = req.query.base || "USD";

  try {
    const url = `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_API_KEY}/latest/${base}`;
    const response = await axios.get(url);

    res.json({
      base,
      rates: {
        KZT: response.data.conversion_rates.KZT,
        EUR: response.data.conversion_rates.EUR,
        RUB: response.data.conversion_rates.RUB
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch currency rates" });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
