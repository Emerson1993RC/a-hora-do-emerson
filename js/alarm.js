// ================= Alarme / Lembrete =================
(() => {
    const STORAGE_KEY = 'hora-do-emerson-alarmes';
    const form = document.getElementById('alarm-form');
    const hourSelect = document.getElementById('alarm-hour');
    const minuteSelect = document.getElementById('alarm-minute');
    const labelInput = document.getElementById('alarm-label');
    const list = document.getElementById('alarm-list');
    const empty = document.getElementById('alarm-empty');
    const ringingBox = document.getElementById('alarm-ringing');
    const ringingLabel = document.getElementById('alarm-ringing-label');

    // Seletores sempre em 24 horas (00–23), sem depender da configuração do Windows
    for (let h = 0; h < 24; h++) hourSelect.add(new Option(pad(h), h));
    for (let m = 0; m < 60; m++) minuteSelect.add(new Option(pad(m), m));

    function presetTime() {
        const next = new Date(Date.now() + 60000); // sugere o próximo minuto
        hourSelect.value = next.getHours();
        minuteSelect.value = next.getMinutes();
    }
    presetTime();

    let alarms = load();
    let snooze = null;        // { at: ms, label }
    const fired = {};         // evita tocar duas vezes no mesmo minuto

    function load() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(alarms));
    }

    function render() {
        list.innerHTML = '';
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
                    save();
                    render();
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
                    save();
                    render();
                });

                li.append(toggle, info, remove);
                list.appendChild(li);
            });
        empty.hidden = alarms.length > 0;
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        alarms.push({
            id: Date.now(),
            time: pad(hourSelect.value) + ':' + pad(minuteSelect.value), // "HH:MM" em 24h
            label: labelInput.value.trim(),
            enabled: true,
        });
        save();
        render();
        form.reset();
        presetTime();
    });

    function ring(label) {
        ringingLabel.textContent = label || 'Alarme!';
        ringingBox.hidden = false;
        Sound.startLoop();
        document.title = '⏰ ' + (label || 'Alarme!');
        notify('⏰ ' + (label || 'Alarme!'), 'Seu alarme está tocando.');
    }

    function dismiss() {
        ringingBox.hidden = true;
        Sound.stopLoop();
        document.title = 'A Hora do Emerson';
    }

    document.getElementById('alarm-stop').addEventListener('click', () => {
        snooze = null;
        dismiss();
    });

    document.getElementById('alarm-snooze').addEventListener('click', () => {
        snooze = { at: Date.now() + 5 * 60 * 1000, label: ringingLabel.textContent };
        dismiss();
    });

    function check() {
        const now = new Date();
        const hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
        const dayKey = now.toDateString() + ' ' + hhmm;

        alarms.forEach(alarm => {
            const key = alarm.id + ' ' + dayKey;
            if (alarm.enabled && alarm.time === hhmm && !fired[key]) {
                fired[key] = true;
                ring(alarm.label);
            }
        });

        if (snooze && Date.now() >= snooze.at) {
            const label = snooze.label;
            snooze = null;
            ring(label);
        }
    }

    render();
    check();
    setInterval(check, 1000);
})();
