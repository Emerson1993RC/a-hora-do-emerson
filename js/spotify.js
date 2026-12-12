// ================= Spotify (player incorporado) =================
(() => {
    const KEY = 'hora-do-emerson-spotify';
    const LIKED_URL = 'https://open.spotify.com/collection/tracks';
    const frame = document.getElementById('spotify-frame');
    const form = document.getElementById('spotify-form');
    const input = document.getElementById('spotify-url');
    const hint = document.getElementById('spotify-hint');
    const changeBtn = document.getElementById('spotify-change');

    // Aceita links como https://open.spotify.com/playlist/ID?si=... ou spotify:playlist:ID
    function toEmbed(link) {
        const m = link.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track|artist|episode|show)\/([A-Za-z0-9]+)/)
            || link.match(/^spotify:(playlist|album|track|artist|episode|show):([A-Za-z0-9]+)$/);
        return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator` : null;
    }

    // "Músicas Curtidas" é particular: o Spotify não deixa colocar dentro de outro site
    function isLikedSongs(link) {
        return /open\.spotify\.com\/(?:intl-[a-z-]+\/)?collection\//.test(link) || /^spotify:(user:[^:]+:)?collection/.test(link);
    }

    function showControls() {
        frame.hidden = false;
        form.hidden = true;
        hint.hidden = true;
        changeBtn.hidden = false;
    }

    function showEmbed(embedUrl) {
        frame.innerHTML = '';
        const iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.loading = 'lazy';
        iframe.title = 'Spotify';
        iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
        frame.appendChild(iframe);
        showControls();
    }

    function showLikedSongs() {
        frame.innerHTML = '';
        const link = document.createElement('a');
        link.className = 'spotify-open';
        link.href = LIKED_URL;
        link.target = 'spotify';
        link.rel = 'noopener';
        link.textContent = '💚 Abrir Músicas Curtidas no Spotify';
        const note = document.createElement('p');
        note.className = 'hint';
        note.textContent = 'O Spotify não deixa as Músicas Curtidas tocarem dentro de outro site, então elas abrem numa aba do Spotify. '
            + 'Para tocar aqui dentro, crie uma playlist com elas e cole o link dessa playlist.';
        frame.append(link, note);
        showControls();
    }

    function show(saved) {
        if (saved === 'liked') showLikedSongs();
        else showEmbed(saved);
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        const value = input.value.trim();
        if (isLikedSongs(value)) {
            localStorage.setItem(KEY, 'liked');
            show('liked');
            return;
        }
        const embed = toEmbed(value);
        if (!embed) {
            hint.hidden = false;
            hint.textContent = 'Link não reconhecido. Use um link de playlist, álbum ou música do Spotify.';
            return;
        }
        localStorage.setItem(KEY, embed);
        show(embed);
    });

    changeBtn.addEventListener('click', () => {
        form.hidden = false;
        hint.hidden = false;
        changeBtn.hidden = true;
        input.focus();
    });

    const saved = localStorage.getItem(KEY);
    if (saved) show(saved);
})();
