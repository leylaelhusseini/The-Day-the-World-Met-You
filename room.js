const room = document.getElementById("room");
const tvScreen = document.getElementById("tvScreen");
const macScreen = document.getElementById("macScreen");
const show = document.getElementById("show");
const music = new Audio("noSurprises.mp3");
music.loop = true;
const shows = ["batman.mp4", "popeye.mp4#t=6.5", "tomandjerry.mp4#t=5", "cinderella.mp4", "MM.mp4", "scoobydoo.mp4"];
let channel = 0;
function unlockMusic() {
  music.muted = true;
  music.play().then(() => {
    music.pause();
    music.currentTime = 0;
    music.muted = false;
  });
}
function showRoom() {
  room.classList.add("show", "dizzy");
  document.getElementById("bg").pause();
}
function leaveRoom() {
  closeTv();
  macScreen.classList.remove("show");
  room.classList.remove("show");
  document.getElementById("bg").play();
  music.pause();
}
function playShow() {
  show.src = shows[channel];
  show.play();
}
function closeTv() {
  show.pause();
  tvScreen.classList.remove("show");
}
document.getElementById("tv").addEventListener("click", () => {
  showBox();
  music.pause();
  tvScreen.classList.add("show");
  playShow();
});
document.getElementById("next").addEventListener("click", () => {
  channel = (channel + 1) % shows.length;
  playShow();
});
document.getElementById("back").addEventListener("click", () => {
  closeTv();
  music.play();
});
document.getElementById("macbook").addEventListener("click", () => {
  showBox();
  macScreen.classList.add("show");
});
document.getElementById("closeMac").addEventListener("click", () => {
  macScreen.classList.remove("show");
});