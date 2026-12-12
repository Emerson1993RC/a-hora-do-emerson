// ================= Abas (Pausas / Alarmes / Cronômetro) =================
const Tabs = (() => {
    const tabs = document.querySelectorAll('.tab');

    function select(name) {
        tabs.forEach(t => {
            const active = t.dataset.tab === name;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', active);
            document.getElementById('panel-' + t.dataset.tab).hidden = !active;
        });
        localStorage.setItem('hora-do-emerson-aba', name);
    }

    tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.tab)));
    select(localStorage.getItem('hora-do-emerson-aba') || 'pomodoro');

    return { select };
})();
