const eyes = document.getElementById("eyes");
const list = document.getElementById("list");
const greetings = {
  FR: "Bienvenue",
  IT:"Benvenuto",
  JP:"ようこそ",
  ES:"Bienvenido",
  MX: "Bienvenido",
  AR: "Bienvenido",
  CO: "Bienvenido",
  BR: "Bem-vindo",
  PT: "Bem-vindo",
  DE:"Willkommen",
  AT:"Willkommen",
  NL: "Welkom",   
CN: "欢迎",
  KR: "환영합니다",
  IN: "स्वागत है",
  RU:"Добро пожаловать",
  TR: "Hoş geldin",
  GR: "Καλώς ήρθες",
AM: "Բարի գալուստ",
  IR: "خوش آمدید",
  SE: "Välkommen",
  PL:  "Witaj"
};
const arabCountries = [
  "LB",
  "SY",
  "JO",
  "PS",
  "IQ",
  "SA",
  "AE",
  "QA",
  "KW",
  "BH",
  "OM",
  "YE",
  "EG",
  "SD",
  "LY",
  "TN",
  "DZ",
  "MA",
  "MR",
  "SO",
  "DJ",
  "KM"
];
arabCountries.forEach((code) => {
  greetings[code] = "أهلا وسهلا";
});
let today = {};
let memories = JSON.parse(localStorage.getItem("memories")) || [];
function showBox(id) {
  document.querySelectorAll(".box").forEach((box) => {
    box.classList.toggle("show", box.id === id);
  });
}
let weather = {
  fetchCity: function (city) {
    fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + city)
      .then((response) => response.json())
      .then((data) => {
        if (!data.results) {
          alert("i can't find this city :(");
          return;
        }
        const place = data.results[0];
        today.city = place.name;
        today.hello = greetings[place.country_code] || "Welcome";
        turnGlobe(place.latitude, place.longitude);
        this.fetchWeather(place.latitude, place.longitude);
      })
      .catch((error) => {
        alert("something went wrong: " + error.message);
      });
  },
  fetchWeather: function (lat, lon) {
    fetch(
      "https://archive-api.open-meteo.com/v1/archive?latitude=" +
        lat +
        "&longitude=" +
        lon +
        "&start_date=" +
        today.date +
        "&end_date=" +
        today.date +
        "&daily=weather_code,temperature_2m_max&timezone=auto"
    )
      .then((response) => {
        if (!response.ok) {
          alert("couldn't get the weather");
          return;
        }
        return response.json();
      })
      .then((data) => {
        if (data) {
          this.displayWeather(data);
        }
      })
      .catch((error) => {
        alert("something went wrong: " + error.message);
      });
  },
  displayWeather: function (data) {
    const code = data.daily.weather_code[0];
    const temp = data.daily.temperature_2m_max[0];
    today.weather = this.words(code) + ", " + temp + "℃";
    wakeUp();
    fetchSky();
  },
  words: function (code) {
    if (code === null) return "a mystery sky";
    if (code <= 3) return "a calm sky";
    if (code <= 48) return "a foggy day";
    if (code <= 67) return "it was raining";
    if (code <= 77) return "it was snowing";
    if (code <= 82) return "rain showers";
    if (code <= 86) return "snow showers";
    return "a storm";
  }
};
function fetchSky() {
  const img = document.getElementById("sky");
  const text = document.getElementById("skyText");
  img.style.display = "none";
  if (today.date < "1995-06-16") {
    text.innerText = "you are older than NASA's picture diary";
    return;
  }
  text.innerText = "looking at the sky...";
  const day = today.date.replaceAll("-", "").slice(2);
  fetch("https://science.nasa.gov/wp-json/wp/v2/apod-basic/" + day)
    .then((response) => {
      if (!response.ok) {
        text.innerText = "the sky is shy today";
        return;
      }
      return response.json();
    })
    .then((data) => {
      if (!data) return;
      text.innerText = "the sky that day: " + data.title;
      if (data.media_type !== "image") return;
      img.src = data.hdurl;
      img.style.display = "block";
      today.sky = data.hdurl;
    });
}
function wakeUp() {
  document.getElementById("hello").innerText = today.hello;
  eyes.classList.add("closed");
  setTimeout(() => {
    document.getElementById("where").innerText = today.city + ", " + today.date;
    document.getElementById("weather").innerText = today.weather;
    showBox();
    showRoom();
    eyes.classList.replace("closed", "waking");
  }, 3000);
  setTimeout(() => {
    eyes.classList.remove("waking");
    if (!room.classList.contains("show")) return;
    music.play();
    showBox("day");
  }, 8000);
}
function addImage(li, src) {
  if (!src) return;
  const img = document.createElement("img");
  img.src = src;
  li.appendChild(img);
}
function showList() {
  list.innerHTML = memories.length ? "" : "nothing yet...";
  memories.forEach((memory, i) => {
    const li = document.createElement("li");
    const text = document.createElement("p");
    const edit = document.createElement("button");
    const del = document.createElement("button");
    let place = "";
    if (memory.city) {
      place = " in " + memory.city + " - " + memory.weather;
    }
    text.textContent = memory.date + place + ' - "' + memory.note + '"';
    edit.textContent = "edit";
    del.textContent = "delete";
    edit.addEventListener("click", () => {
      const note = prompt("new note:", memory.note);
      if (note) {
        memory.note = note;
        saveList();
      }
    });
    del.addEventListener("click", () => {
      memories.splice(i, 1);
      saveList();
    });
    li.appendChild(text);
    addImage(li, memory.sky);
    addImage(li, memory.picture);
    li.appendChild(edit);
    li.appendChild(del);
    list.appendChild(li);
  });
}
function saveList() {
  try {
    localStorage.setItem("memories", JSON.stringify(memories));
  } catch (error) {
    alert("no more space! delete an old memory first");
    return false;
  }
  showList();
  return true;
}
function readFile(file, done) {
  if (!file) {
    done("");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => done(reader.result);
  reader.readAsDataURL(file);
}
document.getElementById("add").addEventListener("click", () => showBox("addForm"));
document.getElementById("addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const picture = document.getElementById("myPicture").files[0];
  if (picture && picture.size > 1000000) {
    alert("that file is too big, pick a smaller one");
    return;
  }
  readFile(picture, (pictureData) => {
    memories.push({
      date: document.getElementById("myDate").value,
      note: document.getElementById("myNote").value,
      picture: pictureData
    });
    if (!saveList()) {
      memories.pop();
      return;
    }
    e.target.reset();
    showBox("memoryBox");
  });
});
const max = new Date();
max.setDate(max.getDate() - 7);
document.getElementById("birthday").max = max.toISOString().split("T")[0];
document.getElementById("start").addEventListener("click", () => showBox("form"));
document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  unlockMusic();
  today = { date: document.getElementById("birthday").value };
  weather.fetchCity(document.getElementById("city").value);
});
document.getElementById("save").addEventListener("click", () => {
  const note = prompt("write something to baby you:");
  if (note === null) return;
  memories.push({
    date: today.date,
    city: today.city,
    weather: today.weather,
    sky: today.sky,
    note: note
  });
  if (!saveList()) {
    memories.pop();
    return;
  }
  showBox("memoryBox");
});
document.getElementById("home").addEventListener("click", () => {
  leaveRoom();
  showBox("title");
});
document.getElementById("memories").addEventListener("click", () => {
  const open = document.getElementById("memoryBox").classList.contains("show");
  showList();
  showBox(open ? "" : "memoryBox");
});
document.getElementById("close").addEventListener("click", () => showBox());
document.getElementById("about").addEventListener("click", () => showBox("aboutBox"));
window.onload = () => {
  setTimeout(() => {
    const loader = document.getElementById("loader");
    loader.classList.add("hide");
    setTimeout(() => loader.remove(), 1500);
  }, 7000);
};