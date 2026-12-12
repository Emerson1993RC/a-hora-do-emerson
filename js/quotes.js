// ================= Frases inspiradoras =================
(() => {
    const el = document.getElementById('inspirational-quote');
    const quotes = [
        "Ter esperança é continuar andando, mesmo sem ver o fim da estrada. Deus vai à frente, preparando o caminho. 🙏🏼",
        "A dor que você vem sentindo não se compara às promessas de Deus para sua vida. 🙏🏼",
        "Senhor, acalma meu coração, leva embora o que me inquieta, renova minhas forças e me sustenta neste dia! Amém 🙏🏼",
        "Neste novo amanhecer, declaro vitória, força e alegria sobre a sua vida. Declaro que você alcançará os mais lindos sonhos de Deus.",
        "A vida fica muito mais leve quando você entende que só precisa agradar o Criador, e não as criaturas.",
        "Deus nunca desampara; Ele sempre provê tudo no tempo certo. 🙏🏼",
    ];
    let i = 0;

    function next() {
        el.classList.remove('show');
        setTimeout(() => {
            el.textContent = quotes[i];
            el.classList.add('show');
            i = (i + 1) % quotes.length;
        }, 300);
    }

    next();
    setInterval(next, 10000);
})();
