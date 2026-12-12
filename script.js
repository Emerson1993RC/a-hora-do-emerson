const secondHand = document.querySelector('[data-second-hand]');
const minuteHand = document.querySelector('[data-minute-hand]');
const hourHand = document.querySelector('[data-hour-hand]');

function setClock() {
    const currentDate = new Date();
    const secondsRatio = currentDate.getSeconds() / 60;
    const minutesRatio = (secondsRatio + currentDate.getMinutes()) / 60;
    const hoursRatio = (minutesRatio + currentDate.getHours()) / 12;
    setRotation(secondHand, secondsRatio);
    setRotation(minuteHand, minutesRatio);
    setRotation(hourHand, hoursRatio);
}

function setRotation(element, rotationRatio) {
    element.style.setProperty('--rotation', rotationRatio * 360);
}

// Lógica para as frases inspiradoras
const quoteElement = document.getElementById('inspirational-quote');
const quotes = [
    "Ter esperança é continuar andando, mesmo sem ver o fim da estrada.Deus vai à frente, preparando o caminho. 🙏🏼",
    "A dor que você vem sentindo, não se compara as promessas de Deus para sua vida. 🙏🏼",
    "Senhor, acalma meu coração, leva embora o que me inquieta, renova minhas forças e me sustenta nesse dia!Amém 🙏🏼",
    "Neste novo amanhecer, declaro vitória, força e alegria sobre a sua vida. Declaro que você alcançará os mais lindos sonhos de Deus.",
    "A vida fica muito mais leve quando você entende que só precisa agradar o Criador, e não as criaturas.",
    "Deus nunca desampara; Ele sempre provê tudo no tempo certo. 🙏🏼",
];

let currentQuoteIndex = 0;

function setQuote() {
    quoteElement.textContent = quotes[currentQuoteIndex];
    currentQuoteIndex = (currentQuoteIndex + 1) % quotes.length;
}

// Lógica para o relógio digital
const digitalClockElement = document.getElementById('digital-clock');

function setDigitalClock() {
    const now = new Date();
    const options = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
    const timeString = now.toLocaleTimeString('pt-BR', options);
    digitalClockElement.textContent = timeString;
}

// Chame as funções inicialmente e configure o intervalo
setClock();
setDigitalClock(); // Chamar a função digital pela primeira vez
setQuote();
setInterval(setClock, 1000);
setInterval(setDigitalClock, 1000); // Atualiza o relógio digital a cada segundo

setInterval(setQuote, 10000); // Atualiza a frase a cada 10 segundos

// ================= Abas (Alarme / Cronômetro) =================
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
        document.getElementById('panel-alarm').hidden = tab.dataset.tab !== 'alarm';
        document.getElementById('panel-stopwatch').hidden = tab.dataset.tab !== 'stopwatch';
    });
});

// ================= Som (gerado pelo navegador, sem arquivo) =================
let audioCtx = null;
let beepTimer = null;

function unlockAudio() {
    // O navegador só libera som depois de um clique do usuário
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}
document.addEventListener('click', unlockAudio);
document.addEventListener('keydown', unlockAudio);

function beep(freq, start, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
}

function startAlarmSound() {
    stopAlarmSound();
    if (!audioCtx) return;
    audioCtx.resume();
    const ring = () => {
        const t = audioCtx.currentTime;
        // "bip-bip-bip" estilo despertador
        beep(880, t, 0.15);
        beep(880, t + 0.25, 0.15);
        beep(880, t + 0.5, 0.15);
    };
    ring();
    beepTimer = setInterval(ring, 1200);
}

function stopAlarmSound() {
    clearInterval(beepTimer);
    beepTimer = null;
}

// ================= Alarme / Lembrete =================
const STORAGE_KEY = 'hora-do-emerson-alarmes';
const alarmForm = document.getElementById('alarm-form');
const alarmHourSelect = document.getElementById('alarm-hour');
const alarmMinuteSelect = document.getElementById('alarm-minute');

// Seletores sempre em 24 horas (00–23), sem depender da configuração do Windows
for (let h = 0; h < 24; h++) alarmHourSelect.add(new Option(String(h).padStart(2, '0'), h));
for (let m = 0; m < 60; m++) alarmMinuteSelect.add(new Option(String(m).padStart(2, '0'), m));

function presetAlarmTime() {
    // Já começa sugerindo o próximo minuto
    const next = new Date(Date.now() + 60000);
    alarmHourSelect.value = next.getHours();
    alarmMinuteSelect.value = next.getMinutes();
}
presetAlarmTime();
const alarmLabelInput = document.getElementById('alarm-label');
const alarmList = document.getElementById('alarm-list');
const alarmEmpty = document.getElementById('alarm-empty');
const ringingBox = document.getElementById('alarm-ringing');
const ringingLabel = document.getElementById('alarm-ringing-label');

let alarms = loadAlarms();
let snoozeUntil = null;   // { at: Date, label }
const firedToday = {};    // evita tocar duas vezes no mesmo minuto

function loadAlarms() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveAlarms() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alarms));
}

function renderAlarms() {
    alarmList.innerHTML = '';
    alarms
        .slice()
        .sort((a, b) => a.time.localeCompare(b.time))
        .forEach(alarm => {
            const li = document.createElement('li');
            li.className = 'alarm-item' + (alarm.enabled ? '' : ' off');

            const toggle = document.createElement('input');
            toggle.type = 'checkbox';
            toggle.checked = alarm.enabled;
            toggle.title = 'Ligar/desligar';
            toggle.addEventListener('change', () => {
                alarm.enabled = toggle.checked;
                saveAlarms();
                renderAlarms();
            });

            const info = document.createElement('div');
            info.className = 'alarm-info';
            const time = document.createElement('strong');
            time.textContent = alarm.time;
            const label = document.createElement('span');
            label.textContent = alarm.label || 'Alarme';
            info.append(time, label);

            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'icon-btn';
            remove.textContent = '🗑️';
            remove.title = 'Excluir';
            remove.addEventListener('click', () => {
                alarms = alarms.filter(a => a.id !== alarm.id);
                saveAlarms();
                renderAlarms();
            });

            li.append(toggle, info, remove);
            alarmList.appendChild(li);
        });
    alarmEmpty.hidden = alarms.length > 0;
}

alarmForm.addEventListener('submit', event => {
    event.preventDefault();
    alarms.push({
        id: Date.now(),
        time: pad(alarmHourSelect.value) + ':' + pad(alarmMinuteSelect.value), // "HH:MM" em 24h
        label: alarmLabelInput.value.trim(),
        enabled: true,
    });
    saveAlarms();
    renderAlarms();
    alarmForm.reset();
    presetAlarmTime();
});

function ringAlarm(label) {
    ringingLabel.textContent = label || 'Alarme!';
    ringingBox.hidden = false;
    startAlarmSound();
    document.title = '⏰ ' + (label || 'Alarme!');
}

function dismissAlarm() {
    ringingBox.hidden = true;
    stopAlarmSound();
    document.title = 'A Hora do Emerson';
}

document.getElementById('alarm-stop').addEventListener('click', () => {
    snoozeUntil = null;
    dismissAlarm();
});

document.getElementById('alarm-snooze').addEventListener('click', () => {
    snoozeUntil = { at: Date.now() + 5 * 60 * 1000, label: ringingLabel.textContent };
    dismissAlarm();
});

function pad(n, size = 2) {
    return String(n).padStart(size, '0');
}

function checkAlarms() {
    const now = new Date();
    const hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    const dayKey = now.toDateString() + ' ' + hhmm;

    alarms.forEach(alarm => {
        const key = alarm.id + ' ' + dayKey;
        if (alarm.enabled && alarm.time === hhmm && !firedToday[key]) {
            firedToday[key] = true;
            ringAlarm(alarm.label);
        }
    });

    if (snoozeUntil && Date.now() >= snoozeUntil.at) {
        const label = snoozeUntil.label;
        snoozeUntil = null;
        ringAlarm(label);
    }
}

renderAlarms();
checkAlarms();
setInterval(checkAlarms, 1000);

// ================= Cronômetro =================
const swDisplay = document.getElementById('stopwatch-display');
const swStart = document.getElementById('sw-start');
const swLap = document.getElementById('sw-lap');
const swReset = document.getElementById('sw-reset');
const lapList = document.getElementById('lap-list');

let swRunning = false;
let swStartedAt = 0;   // momento em que começou a contar (ms)
let swElapsed = 0;     // tempo acumulado antes da última pausa (ms)
let swTimer = null;
let lastLapTotal = 0;

function formatStopwatch(ms) {
    const tenths = Math.floor(ms / 100) % 10;
    const totalSeconds = Math.floor(ms / 1000);
    const s = totalSeconds % 60;
    const m = Math.floor(totalSeconds / 60) % 60;
    const h = Math.floor(totalSeconds / 3600);
    return `${pad(h)}:${pad(m)}:${pad(s)}.${tenths}`;
}

function currentStopwatchTime() {
    return swElapsed + (swRunning ? Date.now() - swStartedAt : 0);
}

function updateStopwatch() {
    swDisplay.textContent = formatStopwatch(currentStopwatchTime());
}

swStart.addEventListener('click', () => {
    if (swRunning) {
        swElapsed = currentStopwatchTime();
        swRunning = false;
        clearInterval(swTimer);
        swStart.textContent = 'Continuar';
        swLap.disabled = true;
    } else {
        swStartedAt = Date.now();
        swRunning = true;
        swTimer = setInterval(updateStopwatch, 50);
        swStart.textContent = 'Pausar';
        swLap.disabled = false;
        swReset.disabled = false;
    }
    updateStopwatch();
});

swLap.addEventListener('click', () => {
    const total = currentStopwatchTime();
    const li = document.createElement('li');
    li.innerHTML = `<span>Volta ${lapList.children.length + 1}</span>` +
        `<span>+${formatStopwatch(total - lastLapTotal)}</span>` +
        `<strong>${formatStopwatch(total)}</strong>`;
    lapList.prepend(li);
    lastLapTotal = total;
});

swReset.addEventListener('click', () => {
    clearInterval(swTimer);
    swRunning = false;
    swElapsed = 0;
    lastLapTotal = 0;
    lapList.innerHTML = '';
    swStart.textContent = 'Iniciar';
    swLap.disabled = true;
    swReset.disabled = true;
    updateStopwatch();
});




