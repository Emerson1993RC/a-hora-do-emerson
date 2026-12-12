// ================= Spotify (player incorporado) =================
(() => {
    const KEY = 'hora-do-emerson-spotify';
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

    function show(embedUrl) {
        frame.innerHTML = '';
        const iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.loading = 'lazy';
        iframe.title = 'Spotify';
        iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
        frame.appendChild(iframe);
        frame.hidden = false;
        form.hidden = true;
        hint.hidden = true;
        changeBtn.hidden = false;
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        const embed = toEmbed(input.value.trim());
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
