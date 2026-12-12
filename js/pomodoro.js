// ================= Pomodoro (foco + pausas) =================
(() => {
    const SETTINGS_KEY = 'hora-do-emerson-pomodoro-ajustes';
    const STATE_KEY = 'hora-do-emerson-pomodoro-estado';
    const CIRCUMFERENCE = 2 * Math.PI * 54;

    const PHASES = {
        focus: { label: 'Foco', hint: 'Trabalhe concentrado. Na pausa aparecem os alongamentos. 💪' },
        short: { label: 'Pausa curta', hint: 'Levante, alongue e beba água! 💧' },
        long: { label: 'Pausa longa', hint: 'Pausa maior: caminhe um pouco e descanse a vista. 🚶' },
    };

    const el = {
        box: document.getElementById('pomo'),
        phase: document.getElementById('pomo-phase'),
        time: document.getElementById('pomo-time'),
        ring: document.getElementById('pomo-ring'),
        cycle: document.getElementById('pomo-cycle'),
        hint: document.getElementById('pomo-hint'),
        start: document.getElementById('pomo-start'),
        skip: document.getElementById('pomo-skip'),
        reset: document.getElementById('pomo-reset'),
        focus: document.getElementById('set-focus'),
        short: document.getElementById('set-short'),
        long: document.getElementById('set-long'),
        cycles: document.getElementById('set-cycles'),
        auto: document.getElementById('set-auto'),
        notifyBtn: document.getElementById('notify-btn'),
        alarmBox: document.getElementById('alarm-ringing'),
    };

    // ---------- Ajustes ----------
    const settings = Object.assign(
        { focus: 25, short: 5, long: 15, cycles: 4, auto: true },
        readJSON(SETTINGS_KEY)
    );

    function readJSON(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || {};
        } catch {
            return {};
        }
    }

    function fillSettings() {
        el.focus.value = settings.focus;
        el.short.value = settings.short;
        el.long.value = settings.long;
        el.cycles.value = settings.cycles;
        el.auto.checked = settings.auto;
    }

    function saveSettings() {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }

    function duration(phase) {
        return settings[phase] * 60 * 1000;
    }

    // ---------- Estado ----------
    const state = Object.assign(
        { phase: 'focus', cycle: 1, running: false, endsAt: 0, remaining: duration('focus') },
        readJSON(STATE_KEY)
    );

    function saveState() {
        localStorage.setItem(STATE_KEY, JSON.stringify(state));
    }

    // ---------- Ações ----------
    function start() {
        state.running = true;
        state.endsAt = Date.now() + state.remaining;
        saveState();
        render();
    }

    function pause() {
        state.remaining = Math.max(0, state.endsAt - Date.now());
        state.running = false;
        saveState();
        render();
    }

    function nextPhase() {
        if (state.phase === 'focus') {
            state.phase = state.cycle >= settings.cycles ? 'long' : 'short';
        } else {
            state.cycle = state.phase === 'long' ? 1 : state.cycle + 1;
            state.phase = 'focus';
        }
        state.remaining = duration(state.phase);
        state.running = false;

        if (state.phase === 'focus') {
            Stretches.hide();
        } else {
            Tabs.select('pomodoro');
            Stretches.showNext();
        }
    }

    function complete() {
        const wasFocus = state.phase === 'focus';
        Sound.chime(3, wasFocus ? 880 : 660);
        notify(
            wasFocus ? '🍅 Hora da pausa!' : '💪 De volta ao foco!',
            wasFocus ? 'Levante, alongue e beba água.' : 'Pausa encerrada. Bora continuar!'
        );
        nextPhase();
        if (settings.auto) start();
        else {
            saveState();
            render();
        }
    }

    function reset() {
        state.phase = 'focus';
        state.cycle = 1;
        state.running = false;
        state.remaining = duration('focus');
        Stretches.hide();
        saveState();
        render();
    }

    // ---------- Tela ----------
    function remainingNow() {
        return state.running ? Math.max(0, state.endsAt - Date.now()) : state.remaining;
    }

    function render() {
        const left = remainingNow();
        const totalSec = Math.ceil(left / 1000);
        const text = `${pad(Math.floor(totalSec / 60))}:${pad(totalSec % 60)}`;
        const phase = PHASES[state.phase];

        el.box.dataset.phase = state.phase;
        el.phase.textContent = phase.label;
        el.hint.textContent = phase.hint;
        el.time.textContent = text;
        el.cycle.textContent = `Ciclo ${state.cycle} de ${settings.cycles}`;
        el.start.textContent = state.running ? 'Pausar' : (left < duration(state.phase) ? 'Continuar' : 'Iniciar');

        const progress = 1 - left / duration(state.phase);
        el.ring.style.strokeDasharray = CIRCUMFERENCE;
        el.ring.style.strokeDashoffset = CIRCUMFERENCE * Math.min(1, Math.max(0, progress));

        // Mostra o tempo na aba do navegador (se nenhum alarme estiver tocando)
        if (el.alarmBox.hidden) {
            document.title = state.running
                ? `${state.phase === 'focus' ? '🍅' : '🧘'} ${text} · ${phase.label}`
                : 'A Hora do Emerson';
        }
    }

    function tick() {
        if (state.running && Date.now() >= state.endsAt) {
            state.remaining = 0;
            complete();
        }
        render();
    }

    // ---------- Eventos ----------
    el.start.addEventListener('click', () => (state.running ? pause() : start()));
    el.skip.addEventListener('click', () => {
        const wasRunning = state.running;
        nextPhase();
        if (wasRunning) start();
        else {
            saveState();
            render();
        }
    });
    el.reset.addEventListener('click', reset);

    function onSettingsChange() {
        const clamp = (v, min, max, fallback) => {
            const n = Math.round(Number(v));
            return Number.isFinite(n) && n >= min ? Math.min(n, max) : fallback;
        };
        settings.focus = clamp(el.focus.value, 1, 180, settings.focus);
        settings.short = clamp(el.short.value, 1, 60, settings.short);
        settings.long = clamp(el.long.value, 1, 60, settings.long);
        settings.cycles = clamp(el.cycles.value, 1, 12, settings.cycles);
        settings.auto = el.auto.checked;
        saveSettings();
        // Se o tempo ainda não começou a correr, já aplica o novo tempo
        if (!state.running) {
            state.remaining = duration(state.phase);
            saveState();
        }
        render();
    }

    [el.focus, el.short, el.long, el.cycles, el.auto].forEach(input =>
        input.addEventListener('change', onSettingsChange)
    );

    document.querySelectorAll('[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
            const [focus, short, long, cycles] = btn.dataset.preset.split(',').map(Number);
            Object.assign(settings, { focus, short, long, cycles });
            fillSettings();
            onSettingsChange();
        });
    });

    // Aviso na área de trabalho
    function updateNotifyBtn() {
        if (!('Notification' in window)) {
            el.notifyBtn.hidden = true;
        } else if (Notification.permission === 'granted') {
            el.notifyBtn.textContent = '🔔 Avisos na área de trabalho ativados';
            el.notifyBtn.disabled = true;
        } else if (Notification.permission === 'denied') {
            el.notifyBtn.textContent = '🔕 Avisos bloqueados no navegador';
            el.notifyBtn.disabled = true;
        }
    }
    el.notifyBtn.addEventListener('click', () => Notification.requestPermission().then(updateNotifyBtn));

    // ---------- Início ----------
    fillSettings();
    updateNotifyBtn();
    // Se a página ficou fechada e o tempo acabou há mais de 1 minuto, só passa para a próxima etapa (sem tocar)
    if (state.running && Date.now() > state.endsAt + 60000) {
        nextPhase();
        saveState();
    }
    if (state.phase !== 'focus') Stretches.showNext();
    render();
    setInterval(tick, 250);
})();
