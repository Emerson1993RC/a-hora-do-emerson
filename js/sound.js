// ================= Som (gerado pelo navegador, sem arquivo de áudio) =================
const Sound = (() => {
    let ctx = null;
    let loopTimer = null;

    function unlock() {
        // O navegador só libera som depois de um clique ou tecla do usuário
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
    }
    document.addEventListener('click', unlock);
    document.addEventListener('keydown', unlock);

    function isUnlocked() {
        return !!ctx && ctx.state === 'running';
    }

    function beep(freq, start, duration) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.05);
    }

    // "bip-bip-bip" de despertador
    function triple(freq = 880) {
        if (!ctx) return;
        ctx.resume();
        const t = ctx.currentTime;
        beep(freq, t, 0.15);
        beep(freq, t + 0.25, 0.15);
        beep(freq, t + 0.5, 0.15);
    }

    // Toca o bip-bip-bip algumas vezes e para sozinho (usado no Pomodoro)
    function chime(times = 3, freq = 880) {
        stopLoop();
        let count = 0;
        triple(freq);
        loopTimer = setInterval(() => {
            count++;
            if (count >= times) return stopLoop();
            triple(freq);
        }, 1200);
    }

    // Toca sem parar até alguém chamar stopLoop() (usado no Alarme)
    function startLoop() {
        stopLoop();
        triple();
        loopTimer = setInterval(triple, 1200);
    }

    function stopLoop() {
        clearInterval(loopTimer);
        loopTimer = null;
    }

    function isPlaying() {
        return loopTimer !== null;
    }

    return { unlock, isUnlocked, chime, startLoop, stopLoop, isPlaying };
})();

// Utilitário usado em vários arquivos
function pad(n, size = 2) {
    return String(n).padStart(size, '0');
}

// Aviso na área de trabalho (opcional, se o usuário permitir)
function notify(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (!document.hidden) return;
    try {
        new Notification(title, { body, icon: 'img/icon.svg' });
    } catch {
        /* alguns navegadores não deixam criar notificação aqui */
    }
}
