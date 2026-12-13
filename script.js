    document.getElementById("year").textContent = new Date().getFullYear();

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

    // Playlist vidéo du hero : les 3 vidéos s'enchaînent sans son, en boucle
    (() => {
      const video = document.querySelector(".hero-video[data-hero-playlist]");
      if (!video) return;

      let sources = [];
      try { sources = JSON.parse(video.dataset.heroPlaylist); } catch (e) { sources = []; }
      if (!sources.length) return;

      let index = 0;
      let lastSwitch = Date.now();
      video.removeAttribute("loop"); // la boucle est gérée par la playlist

      const FADE_MS = 700;

      const playNext = () => {
        if (Date.now() - lastSwitch < FADE_MS + 400) return; // évite les doubles déclenchements
        lastSwitch = Date.now();
        // Fondu de sortie, changement de vidéo, puis fondu d'entrée
        video.classList.add("fading");
        setTimeout(() => {
          index = (index + 1) % sources.length;
          video.src = sources[index];
          video.load();
          video.play().catch(() => {});
          video.classList.remove("fading");
        }, FADE_MS);
      };

      video.addEventListener("ended", playNext);
      // Filet de sécurité : si "ended" ne se déclenche pas, on surveille le temps écoulé
      setInterval(() => {
        if (video.paused && !video.seeking && document.querySelector(".hero")) {
          const d = video.duration;
          if (!d || isNaN(d) || video.currentTime >= d - 0.05) playNext();
        }
      }, 500);

      video.play().catch(() => {});
    })();
