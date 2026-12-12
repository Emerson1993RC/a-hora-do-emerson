// ================= Relógio analógico + digital + data =================
(() => {
    const secondHand = document.querySelector('[data-second-hand]');
    const minuteHand = document.querySelector('[data-minute-hand]');
    const hourHand = document.querySelector('[data-hour-hand]');
    const digital = document.getElementById('digital-clock');
    const dateEl = document.getElementById('today');

    function setRotation(element, ratio) {
        element.style.setProperty('--rotation', ratio * 360);
    }

    function tick() {
        const now = new Date();
        const s = now.getSeconds() / 60;
        const m = (s + now.getMinutes()) / 60;
        const h = (m + now.getHours()) / 12;
        setRotation(secondHand, s);
        setRotation(minuteHand, m);
        setRotation(hourHand, h);

        digital.textContent = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        const date = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
        dateEl.textContent = date.charAt(0).toUpperCase() + date.slice(1);
    }

    tick();
    setInterval(tick, 1000);
})();
