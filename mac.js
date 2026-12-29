let cam = document.getElementById("cam");
let camText = document.getElementById("camText");
let photos = JSON.parse(localStorage.getItem("photos")) || [];
function stopCamera() {
  if (cam.srcObject) {
    cam.srcObject.getTracks().forEach((track) => track.stop());
    cam.srcObject = null;
  }
}
function closeWindows() {
  stopCamera();
  let windows = document.querySelectorAll(".window");
  for (let i = 0; i < windows.length; i++) {
    windows[i].classList.remove("show");
  }
}
function openWindow(id) {
  closeWindows();
  document.getElementById(id).classList.add("show");
}
document.getElementById("calculator").onclick = function () {
  openWindow("calculatorApp");
};
document.getElementById("notes").onclick = function () {
  openWindow("notesApp");
};
let xButtons = document.querySelectorAll(".x");
for (let i = 0; i < xButtons.length; i++) {
  xButtons[i].onclick = closeWindows;
}
document.getElementById("closeMac").addEventListener("click", closeWindows);
document.getElementById("home").addEventListener("click", closeWindows);
let display = document.getElementById("display");
let result = document.getElementById("result");
function appendtodisplay(x) {
  if (display.textContent == "Syntax Error") {
    display.textContent = "";
  }
  display.textContent = display.textContent + x;
}
function equal() {
  if (display.textContent == "") {
    return;
  }
  try {
    result.textContent = eval(display.textContent);
  } catch (error) {
    display.textContent = "Syntax Error";
  }
}
function clears() {
  display.textContent = "";
  result.textContent = "0";
}
function deletelast() {
  display.textContent = display.textContent.slice(0, -1);
}
let noteForm = document.getElementById("noteForm");
let noteTitle = document.getElementById("noteTitle");
let noteText = document.getElementById("noteText");
let savedTitle = document.getElementById("savedTitle");
let savedText = document.getElementById("savedText");
noteForm.onsubmit = function (event) {
  event.preventDefault();
  if (noteTitle.value == "" || noteText.value == "") {
    alert("Please fill in both the title and note content");
    return;
  }
  localStorage.setItem("noteTitle", noteTitle.value);
  localStorage.setItem("noteText", noteText.value);
  alert("note saved successfully");
};
document.getElementById("displayNote").onclick = function () {
  savedTitle.textContent = localStorage.getItem("noteTitle");
  savedText.textContent = localStorage.getItem("noteText");
};
document.getElementById("clearNote").onclick = function () {
  localStorage.removeItem("noteTitle");
  localStorage.removeItem("noteText");
  noteForm.reset();
  savedTitle.textContent = "";
  savedText.textContent = "";
};
document.getElementById("camera").onclick = function () {
  openWindow("cameraApp");
  camText.textContent = "";
  if (!navigator.mediaDevices) {
    camText.textContent = "camera needs https or localhost";
    return;
  }
  navigator.mediaDevices
    .getUserMedia({ video: true })
    .then((stream) => {
      stopCamera();
      cam.srcObject = stream;

      if (!document.querySelector("#macScreen.show #cameraApp.show")) stopCamera();
    })
    .catch(() => {
      camText.textContent = "i can't open the camera :(";
    });
};
document.getElementById("snap").onclick = function () {
  if (!cam.videoWidth) return;
  let canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = (320 * cam.videoHeight) / cam.videoWidth;
  let pen = canvas.getContext("2d");
  pen.translate(canvas.width, 0);
  pen.scale(-1, 1)
  pen.drawImage(cam, 0, 0, canvas.width, canvas.height);
  photos.push(canvas.toDataURL("image/jpeg", 0.8));
  if (savePhotos()) {
    camText.textContent = "saved to files";
  } else {
    photos.pop();
    camText.textContent = "no more space!";
  }
};
function savePhotos() {
  try {
    localStorage.setItem("photos", JSON.stringify(photos));
    return true;
  } catch (error) {
    return false;
  }
}
function showPhotos() {
  let box = document.getElementById("photos");
  box.innerHTML = photos.length ? "" : "no photos yet...";
  photos.forEach((photo, i) => {
    let item = document.createElement("div");
    item.className = "photo";
    let img = document.createElement("img");
    img.src = photo;
    let del = document.createElement("button");
    del.textContent = "delete";
    del.onclick = function () {
      photos.splice(i, 1);
      savePhotos();
      showPhotos();
    };
    item.append(img, del);
    box.appendChild(item);
  });
}
document.getElementById("files").onclick = function () {
  openWindow("filesApp");
  showPhotos();
};