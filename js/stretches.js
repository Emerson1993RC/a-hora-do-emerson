// ================= Alongamentos ilustrados =================
const Stretches = (() => {
    // Peças do desenho (bonequinho de traço)
    const CHAIR = '<path class="chair" d="M36 44 V82 H78 M38 82 V110 M76 82 V110"/>';
    const FLOOR = '<path class="floor" d="M20 112 H110"/>';
    const head = (x, y) => `<circle class="head" cx="${x}" cy="${y}" r="9"/>`;
    const p = d => `<path d="${d}"/>`;
    const TORSO = p('M56 80 L56 50');
    const LEGS = p('M56 80 L86 80 L86 108 L94 108');

    const svg = body => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
            <style>
                .stretch-figure path { fill: none; stroke: #2c3e50; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
                .stretch-figure .chair { stroke: #b0bec5; stroke-width: 4; }
                .stretch-figure .floor { stroke: #d5dde3; stroke-width: 3; }
                .stretch-figure .head { fill: #2c3e50; }
                .stretch-figure .arrow { stroke: #27ae60; stroke-width: 3; }
            </style>
            ${body}
        </svg>`;

    const list = [
        {
            name: 'Pescoço de lado',
            time: '20 s cada lado',
            steps: 'Sentado com a coluna reta, leve a orelha em direção ao ombro. A mão do mesmo lado apoia a cabeça de leve, sem puxar. Respire devagar.',
            svg: svg(FLOOR + CHAIR + LEGS + TORSO + head(62, 37) + p('M56 54 L42 42 L54 27') + p('M56 54 L64 68 L68 78')),
        },
        {
            name: 'Ombro cruzado',
            time: '20 s cada lado',
            steps: 'Estique um braço na frente do peito. Com a outra mão, segure acima do cotovelo e traga o braço para perto do corpo. Ombros relaxados.',
            svg: svg(FLOOR + CHAIR + LEGS + TORSO + head(56, 36) + p('M56 54 L84 56') + p('M56 56 L62 70 L74 57')),
        },
        {
            name: 'Espreguiçar para cima',
            time: '15 s · repita 3x',
            steps: 'Entrelace os dedos, vire as palmas para cima e estique os braços acima da cabeça. Cresça a coluna como se alguém te puxasse para o teto.',
            svg: svg(FLOOR + CHAIR + LEGS + TORSO + head(56, 37) + p('M52 52 L36 30 L53 9') + p('M60 52 L76 30 L59 9')
                + '<path class="arrow" d="M90 30 V10 M84 16 L90 10 L96 16"/>'),
        },
        {
            name: 'Punhos e dedos',
            time: '15 s cada mão',
            steps: 'Ótimo para quem digita muito. Estique o braço à frente com a palma para fora e, com a outra mão, puxe os dedos para trás com cuidado. Depois faça com a palma para baixo.',
            svg: svg(FLOOR + CHAIR + LEGS + TORSO + head(56, 36) + p('M56 52 L96 52 L96 40') + p('M56 56 L78 64 L94 44')),
        },
        {
            name: 'Giro do tronco',
            time: '20 s cada lado',
            steps: 'Sentado, pés no chão. Gire o tronco para um lado, uma mão no encosto da cadeira e a outra no joelho oposto. Volte devagar e troque o lado.',
            svg: svg(FLOOR + CHAIR + LEGS + TORSO + head(54, 36) + p('M56 54 L44 60 L38 50') + p('M56 54 L72 66 L84 78')
                + '<path class="arrow" d="M70 30 Q82 20 92 30 M86 28 L92 30 L92 24"/>'),
        },
        {
            name: 'Abrir o peito',
            time: '20 s',
            steps: 'Leve as mãos para trás e entrelace os dedos (ou segure no encosto). Abra o peito, aproxime as escápulas e olhe levemente para frente. Ajuda a postura de quem fica curvado.',
            svg: svg(FLOOR + CHAIR + LEGS + p('M56 80 Q62 64 57 50') + head(58, 36) + p('M57 54 L46 64 L42 76') + p('M57 54 L50 66 L46 78')),
        },
        {
            name: 'Perna esticada',
            time: '20 s cada perna',
            steps: 'Na ponta da cadeira, estique uma perna com o calcanhar no chão e a ponta do pé para cima. Incline o tronco à frente com a coluna reta até sentir a parte de trás da coxa.',
            svg: svg(FLOOR + CHAIR + p('M56 80 L76 80 L76 108') + p('M56 80 L104 104 L104 94') + p('M56 80 L62 52') + head(64, 38)
                + p('M62 56 L76 70 L88 84')),
        },
        {
            name: 'Levante e fique na ponta dos pés',
            time: '15 vezes',
            steps: 'Fique em pé, apoie as mãos na mesa se precisar. Suba na ponta dos pés e desça devagar. Ativa a circulação das pernas depois de horas sentado. Aproveite para beber água! 💧',
            svg: svg(FLOOR + head(60, 20) + p('M60 32 L60 66') + p('M60 66 L56 94 L60 104') + p('M60 66 L66 94 L70 104')
                + p('M60 36 L48 54 L50 68') + p('M60 36 L72 54 L70 68')
                + '<path class="arrow" d="M92 96 V74 M86 80 L92 74 L98 80"/>'),
        },
    ];

    const box = document.getElementById('stretch');
    const figure = document.getElementById('stretch-figure');
    const nameEl = document.getElementById('stretch-name');
    const timeEl = document.getElementById('stretch-time');
    const stepsEl = document.getElementById('stretch-steps');
    const countEl = document.getElementById('stretch-count');
    const toggleBtn = document.getElementById('stretch-toggle');

    let index = Number(localStorage.getItem('hora-do-emerson-alongamento')) || 0;

    function render() {
        const s = list[index];
        figure.innerHTML = s.svg;
        nameEl.textContent = s.name;
        timeEl.textContent = s.time;
        stepsEl.textContent = s.steps;
        countEl.textContent = `${index + 1} de ${list.length}`;
        localStorage.setItem('hora-do-emerson-alongamento', index);
    }

    function go(step) {
        index = (index + step + list.length) % list.length;
        render();
    }

    function setVisible(visible) {
        box.hidden = !visible;
        toggleBtn.textContent = visible ? 'Esconder alongamentos' : 'Ver alongamentos agora';
    }

    document.getElementById('stretch-prev').addEventListener('click', () => go(-1));
    document.getElementById('stretch-next').addEventListener('click', () => go(1));
    toggleBtn.addEventListener('click', () => setVisible(box.hidden));

    render();

    return {
        // Chamado quando começa uma pausa: mostra o próximo alongamento da lista
        showNext() {
            go(1);
            setVisible(true);
        },
        hide() {
            setVisible(false);
        },
    };
})();
