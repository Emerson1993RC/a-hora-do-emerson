// ================= Cronômetro =================
(() => {
    const display = document.getElementById('stopwatch-display');
    const startBtn = document.getElementById('sw-start');
    const lapBtn = document.getElementById('sw-lap');
    const resetBtn = document.getElementById('sw-reset');
    const lapList = document.getElementById('lap-list');

    let running = false;
    let startedAt = 0;   // quando começou a contar (ms)
    let elapsed = 0;     // tempo acumulado antes da última pausa (ms)
    let timer = null;
    let lastLapTotal = 0;

    function format(ms) {
        const tenths = Math.floor(ms / 100) % 10;
        const total = Math.floor(ms / 1000);
        return `${pad(Math.floor(total / 3600))}:${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}.${tenths}`;
    }

    function current() {
        return elapsed + (running ? Date.now() - startedAt : 0);
    }

    function update() {
        display.textContent = format(current());
    }

    startBtn.addEventListener('click', () => {
        if (running) {
            elapsed = current();
            running = false;
            clearInterval(timer);
            startBtn.textContent = 'Continuar';
            lapBtn.disabled = true;
        } else {
            startedAt = Date.now();
            running = true;
            timer = setInterval(update, 50);
            startBtn.textContent = 'Pausar';
            lapBtn.disabled = false;
            resetBtn.disabled = false;
        }
        update();
    });

    lapBtn.addEventListener('click', () => {
        const total = current();
        const li = document.createElement('li');
        const name = document.createElement('span');
        name.textContent = 'Volta ' + (lapList.children.length + 1);
        const diff = document.createElement('span');
        diff.textContent = '+' + format(total - lastLapTotal);
        const tot = document.createElement('strong');
        tot.textContent = format(total);
        li.append(name, diff, tot);
        lapList.prepend(li);
        lastLapTotal = total;
    });

    resetBtn.addEventListener('click', () => {
        clearInterval(timer);
        running = false;
        elapsed = 0;
        lastLapTotal = 0;
        lapList.innerHTML = '';
        startBtn.textContent = 'Iniciar';
        lapBtn.disabled = true;
        resetBtn.disabled = true;
        update();
    });
})();
