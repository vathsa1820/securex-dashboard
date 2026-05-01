function showSection(id) {
    document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
}

let isScanning = false;

function analyzePassword() {
    if (isScanning) return;
    isScanning = true;

    let progress = 0;
    const bar = document.getElementById("scan-fill");

    const interval = setInterval(() => {
        progress += 10;
        bar.style.width = progress + "%";

        type("> scanning...");

        if (progress >= 100) {
            clearInterval(interval);
            runAnalysis();
        }
    }, 150);
}

function runAnalysis() {
    const pwd = document.getElementById("password").value;

    let strength = "WEAK";
    if (pwd.length > 8) strength = "MEDIUM";
    if (pwd.length > 12) strength = "STRONG";

    document.getElementById("strength").innerText = strength;
    document.getElementById("entropy").innerText = pwd.length * 4 + " bits";
    document.getElementById("crack-time").innerText = strength === "STRONG" ? "Years" : "Minutes";

    drawMeter(pwd.length);
    log("Analysis complete → " + strength);

    isScanning = false;
}

function drawMeter(val) {
    const c = document.getElementById("threatMeter");
    const ctx = c.getContext("2d");

    ctx.clearRect(0,0,c.width,c.height);

    ctx.beginPath();
    ctx.arc(110,110,80,Math.PI,Math.PI + (val/15)*Math.PI);
    ctx.strokeStyle = "#ff6a00";
    ctx.lineWidth = 8;
    ctx.stroke();
}

function log(msg) {
    const ul = document.getElementById("log-list");
    const li = document.createElement("li");
    li.textContent = msg;
    ul.prepend(li);
}

function type(text) {
    const t = document.getElementById("terminal");
    const line = document.createElement("div");
    t.appendChild(line);

    let i = 0;
    const int = setInterval(()=>{
        line.textContent += text[i];
        i++;
        if(i >= text.length) clearInterval(int);
    },20);
}
function speak(text) {
    const speech = new SpeechSynthesisUtterance(text);

    speech.rate = 1;
    speech.pitch = 0.8;
    speech.lang = "en-US";

    window.speechSynthesis.speak(speech);
}
function speakStatus() {
    const strength = document.getElementById("strength").innerText;
    const entropy = document.getElementById("entropy").innerText;

    speak(`System analysis complete. Strength is ${strength}. ${entropy}`);
}
function startListening() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.start();

    recognition.onresult = function(event) {
        const command = event.results[0][0].transcript.toLowerCase();

        handleCommand(command);
    };
}
function handleCommand(cmd) {

    if (cmd.includes("scan")) {
        speak("Starting scan");
        analyzePassword();
    }

    else if (cmd.includes("status")) {
        speakStatus();
    }

    else if (cmd.includes("dashboard")) {
        showSection("dashboard");
        speak("Opening dashboard");
    }

    else if (cmd.includes("logs")) {
        showSection("logs");
        speak("Opening logs");
    }

    else {
        speak("Command not recognized");
    }
}
speak("Analysis complete. Password is " + strength);