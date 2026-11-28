(function initializeApplication(globalScope) {
  const { MAP_LOCATIONS, STORY_EVENTS } = globalScope.GeographyOfGuiltData;
  const { SceneMapController } = globalScope.GeographyOfGuiltMap;

  const BLACKOUT_MS = 700;
  const INTRO_TRANSITION_MS = 1200;
  const STORY_REVEAL_DELAY_MS = 120;
  const SLIDE_TRANSITION_MS = 340;
  const STORY_TIMELINE_DAYS = 14;
  const CHAPTER_CARD_ENABLED = true;
  const CHAPTER_CARD_HOLD_MS = 920;
  const CHAPTER_CARD_FADE_MS = 360;
  const RESET_VISITED_ON_GUIDED_REPLAY = false;
  const MAP_AMBIENT_SOUND_PATH = "Wind Sound SOUND EFFECT - No Copyright[Download Free].mp3";
  const AMBIENT_AUDIO_SESSION_KEY = "geography-of-guilt.ambient-muted.v2";
  const STORY_PROGRESS_KEY = "geography-of-guilt.story-progress.v1";
  const STREET_WALK_SPEED_PX_PER_S = 28;
  const QUEST_DISCOVERED_KEY = "geography-of-guilt.discovered.v1";
  const QUEST_PHASE_LABELS = Object.freeze({
    isolation: "Isolation",
    conflict: "Conflict",
    rupture: "Rupture",
    separation: "Separation",
    confession: "Confession"
  });

  function toRomanNumeral(value) {
    const numerals = [
      [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
    ];
    let remaining = value;
    let result = "";

    numerals.forEach(([amount, symbol]) => {
      while (remaining >= amount) {
        result += symbol;
        remaining -= amount;
      }
    });

    return result;
  }

  function readDiscoveredSlides() {
    try {
      const parsed = JSON.parse(globalScope.localStorage.getItem(QUEST_DISCOVERED_KEY) || "[]");
      return new Set(
        Array.isArray(parsed)
          ? parsed.filter((value) => Number.isInteger(value) && value >= 0 && value < STORY_EVENTS.length)
          : []
      );
    } catch (error) {
      return new Set();
    }
  }

  // Small synthesized sound effects (no audio files): page turns, chimes,
  // footsteps and whale splashes. They follow the site's Sound On/Off switch
  // and volume slider.
  let soundEffects = null;

  function createSoundEffects(elements) {
    let context = null;
    let noiseBuffer = null;

    function ensureContext() {
      if (!context) {
        const AudioContextClass = globalScope.AudioContext || globalScope.webkitAudioContext;

        if (!AudioContextClass) {
          return null;
        }

        context = new AudioContextClass();
      }

      if (context.state === "suspended") {
        context.resume();
      }

      return context;
    }

    function level() {
      const toggle = elements.ambientToggleButton;
      const isOn = !toggle || toggle.getAttribute("aria-pressed") !== "false";

      if (!isOn) {
        return 0;
      }

      const volume = Number(elements.audioVolumeInput ? elements.audioVolumeInput.value : 25) / 100;
      return Number.isFinite(volume) ? volume : 0.25;
    }

    function getNoise(audio) {
      if (!noiseBuffer) {
        noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
        const data = noiseBuffer.getChannelData(0);

        for (let index = 0; index < data.length; index += 1) {
          data[index] = Math.random() * 2 - 1;
        }
      }

      return noiseBuffer;
    }

    function play(build, baseGain) {
      const gainLevel = level() * baseGain;

      if (gainLevel <= 0) {
        return;
      }

      const audio = ensureContext();

      if (!audio) {
        return;
      }

      const output = audio.createGain();
      output.gain.value = gainLevel;
      output.connect(audio.destination);
      build(audio, output, audio.currentTime);
    }

    function noiseBurst(audio, output, start, duration, filterType, fromFrequency, toFrequency, peak) {
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const envelope = audio.createGain();
      source.buffer = getNoise(audio);
      filter.type = filterType;
      filter.frequency.setValueAtTime(fromFrequency, start);
      filter.frequency.exponentialRampToValueAtTime(toFrequency, start + duration);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(peak, start + duration * 0.15);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(filter).connect(envelope).connect(output);
      source.start(start);
      source.stop(start + duration + 0.05);
    }

    function tone(audio, output, start, frequency, duration, peak, type = "sine") {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(peak, start + 0.01);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope).connect(output);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.05);
    }

    document.addEventListener("pointerdown", ensureContext, { once: true });

    return Object.freeze({
      pageTurn() {
        play((audio, output, now) => {
          noiseBurst(audio, output, now, 0.28, "bandpass", 2600, 700, 0.9);
          noiseBurst(audio, output, now + 0.12, 0.18, "bandpass", 1800, 500, 0.5);
        }, 0.5);
      },
      chime() {
        play((audio, output, now) => {
          [1318.5, 1568, 2093].forEach((frequency, index) => {
            tone(audio, output, now + index * 0.1, frequency, 1.1, 0.35);
          });
        }, 0.6);
      },
      step() {
        play((audio, output, now) => {
          const oscillator = audio.createOscillator();
          const envelope = audio.createGain();
          oscillator.frequency.setValueAtTime(110, now);
          oscillator.frequency.exponentialRampToValueAtTime(55, now + 0.08);
          envelope.gain.setValueAtTime(0.0001, now);
          envelope.gain.exponentialRampToValueAtTime(0.6, now + 0.008);
          envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
          oscillator.connect(envelope).connect(output);
          oscillator.start(now);
          oscillator.stop(now + 0.12);
          noiseBurst(audio, output, now, 0.06, "lowpass", 900, 300, 0.25);
        }, 0.18);
      },
      splash() {
        play((audio, output, now) => {
          noiseBurst(audio, output, now, 0.9, "lowpass", 2200, 400, 0.9);
          noiseBurst(audio, output, now + 0.25, 0.6, "lowpass", 1400, 300, 0.5);
        }, 0.45);
      }
    });
  }

  const EVIDENCE_COLLECTED_KEY = "geography-of-guilt.evidence.v1";

  function readIndexSet(storageKey) {
    try {
      const parsed = JSON.parse(globalScope.localStorage.getItem(storageKey) || "[]");
      return new Set(
        Array.isArray(parsed)
          ? parsed.filter((value) => Number.isInteger(value) && value >= 0 && value < STORY_EVENTS.length)
          : []
      );
    } catch (error) {
      return new Set();
    }
  }

  function evidenceIconSvg(index, label) {
    const evidence = STORY_EVENTS[index] && STORY_EVENTS[index].evidence;
    return evidence && globalScope.EvidenceIcons
      ? globalScope.EvidenceIcons.createEvidenceSvg(evidence.icon, label)
      : "";
  }

  // Game layer: remembers which points have been discovered, lights phase
  // gems in the Quest Log, and shows achievement pop-ups.
  function createQuestController({ onDiscover = () => {} } = {}) {
    const discovered = readDiscoveredSlides();
    const collected = readIndexSet(EVIDENCE_COLLECTED_KEY);
    const satchelElement = document.querySelector("[data-quest-satchel]");
    const epilogueButton = document.querySelector("[data-quest-epilogue]");
    const listeners = { epilogue: [] };
    const countElement = document.querySelector("[data-quest-count]");
    const fillElement = document.querySelector("[data-quest-fill]");
    const nextElement = document.querySelector("[data-quest-next]");
    const gemElements = Array.from(document.querySelectorAll("[data-quest-gem]"));
    const toastElement = document.querySelector("[data-achievement]");
    const toastGemElement = document.querySelector("[data-achievement-gem]");
    const toastTitleElement = document.querySelector("[data-achievement-title]");
    const toastTextElement = document.querySelector("[data-achievement-text]");
    const toastQueue = [];
    let isToastShowing = false;

    function save() {
      try {
        globalScope.localStorage.setItem(QUEST_DISCOVERED_KEY, JSON.stringify(Array.from(discovered)));
      } catch (error) {
        // Progress still works for this visit without storage.
      }
    }

    function discoveredPhases() {
      return new Set(Array.from(discovered).map((index) => STORY_EVENTS[index].psychologyPhase));
    }

    function render() {
      const total = STORY_EVENTS.length;
      const phases = discoveredPhases();

      if (countElement) {
        countElement.textContent = `${discovered.size} of ${total} points discovered`;
      }

      if (fillElement) {
        fillElement.style.width = `${(discovered.size / total) * 100}%`;
      }

      gemElements.forEach((gem) => {
        gem.classList.toggle("is-lit", phases.has(gem.dataset.questGem));
      });

      if (satchelElement) {
        satchelElement.replaceChildren(...STORY_EVENTS.map((storyEvent, index) => {
          const slot = document.createElement("span");
          const evidence = storyEvent.evidence;
          const isCollected = collected.has(index);
          slot.className = `quest-log__slot${isCollected ? " is-collected" : ""}`;
          slot.title = isCollected && evidence
            ? `${evidence.name}: ${evidence.note}`
            : `Point ${index + 1}: open Read Quote & Analysis to find this evidence`;
          slot.innerHTML = isCollected ? evidenceIconSvg(index) : '<span aria-hidden="true">?</span>';
          return slot;
        }));
      }

      if (epilogueButton) {
        epilogueButton.hidden = discovered.size < total;
      }

      if (nextElement) {
        const nextIndex = STORY_EVENTS.findIndex((storyEvent, index) => !discovered.has(index));
        nextElement.textContent = nextIndex === -1
          ? "Quest complete ✦"
          : `Next: ${nextIndex + 1}. ${STORY_EVENTS[nextIndex].locationName}`;
      }
    }

    function showNextToast() {
      if (isToastShowing || !toastQueue.length || !toastElement) {
        return;
      }

      const toast = toastQueue.shift();
      isToastShowing = true;
      toastTitleElement.textContent = toast.title;
      toastTextElement.textContent = toast.text;
      if (toast.iconHtml) {
        toastGemElement.className = "achievement-toast__item";
        toastGemElement.innerHTML = toast.iconHtml;
      } else {
        toastGemElement.className = `achievement-toast__gem phase-${toast.phase}`;
        toastGemElement.innerHTML = "";
      }

      if (soundEffects) {
        soundEffects.chime();
      }
      toastElement.hidden = false;
      globalScope.requestAnimationFrame(() => toastElement.classList.add("is-visible"));

      globalScope.setTimeout(() => {
        toastElement.classList.remove("is-visible");
        globalScope.setTimeout(() => {
          toastElement.hidden = true;
          isToastShowing = false;
          showNextToast();
        }, 350);
      }, 3200);
    }

    function queueToast(toast) {
      toastQueue.push(toast);
      showNextToast();
    }

    function discover(index) {
      if (!Number.isInteger(index) || discovered.has(index)) {
        return;
      }

      const phase = STORY_EVENTS[index].psychologyPhase;
      const isNewPhase = !discoveredPhases().has(phase);

      discovered.add(index);
      save();
      render();
      onDiscover(index);

      if (isNewPhase) {
        queueToast({
          title: "Phase Unlocked",
          text: `${QUEST_PHASE_LABELS[phase] || phase} · ${STORY_EVENTS[index].locationName}`,
          phase
        });
      }

      if (discovered.size === STORY_EVENTS.length) {
        queueToast({
          title: "Quest Complete",
          text: "All 13 points of Raskolnikov’s journey discovered",
          phase: "confession"
        });
      }
    }

    // Evidence is awarded the first time the reader opens a point's quote.
    function collect(index) {
      if (!Number.isInteger(index) || collected.has(index) || !STORY_EVENTS[index].evidence) {
        return;
      }

      collected.add(index);

      try {
        globalScope.localStorage.setItem(EVIDENCE_COLLECTED_KEY, JSON.stringify(Array.from(collected)));
      } catch (error) {
        // Collection still works for this visit without storage.
      }

      render();
      queueToast({
        title: `Evidence Found · ${collected.size} of ${STORY_EVENTS.length}`,
        text: STORY_EVENTS[index].evidence.name,
        iconHtml: evidenceIconSvg(index)
      });
    }

    if (epilogueButton) {
      epilogueButton.addEventListener("click", () => {
        listeners.epilogue.forEach((listener) => listener());
      });
    }

    render();

    return Object.freeze({
      discover,
      collect,
      getDiscovered: () => new Set(discovered),
      getCollected: () => new Set(collected),
      isComplete: () => discovered.size === STORY_EVENTS.length,
      onEpilogueRequest(listener) {
        listeners.epilogue.push(listener);
      }
    });
  }
  const STORY_AUDIO_VOLUME_SESSION_KEY = "geography-of-guilt.story-volume.v2";
  const STORY_ENTRY_MODE = Object.freeze({
    guided: "guided",
    exploratory: "exploratory"
  });
  const PREFERS_REDUCED_MOTION = Boolean(
    globalScope.matchMedia && globalScope.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const STORY_SOUND_FADE_MS = 700;
  const STORY_SOUND_MIN_VOLUME = 0.1;
  const STORY_SOUND_MAX_VOLUME = 1;
  const STORY_SOUND_DEFAULT_VOLUME = 0.25;
  const SUPPORTED_MEDIA_EXTENSIONS = Object.freeze([
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".mp4",
    ".mov",
    ".webm"
  ]);
  const VIDEO_MEDIA_EXTENSIONS = new Set([".mp4", ".mov", ".webm"]);

  function wait(duration) {
    return new Promise((resolve) => {
      globalScope.setTimeout(resolve, duration);
    });
  }

  function motionSafeDuration(duration) {
    return PREFERS_REDUCED_MOTION ? 0 : duration;
  }

  function clamp(value, minimum, maximum) {
    return Math.min(Math.max(value, minimum), maximum);
  }

  // Some local asset filenames include characters like square brackets.
  // Browsers can be inconsistent with those when used directly in URLs, so
  // we normalize them once before handing paths to media elements or Audio().
  function encodeAssetPath(path) {
    return encodeURI(path)
      .replace(/\[/g, "%5B")
      .replace(/\]/g, "%5D")
      .replace(/\(/g, "%28")
      .replace(/\)/g, "%29");
  }

  function unique(values) {
    return Array.from(new Set(values));
  }

  function slugifyLabel(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  const PSYCHOLOGY_PHASE_LABELS = Object.freeze({
    isolation: "Isolation",
    conflict: "Conflict",
    rupture: "Rupture",
    separation: "Separation",
    confession: "Confession"
  });
  const ABSTRACT_PHASE_ORDER = Object.freeze([
    "isolation",
    "conflict",
    "rupture",
    "separation",
    "confession"
  ]);
  const DEFAULT_THEME = "light";

  function getPsychologyPhaseLabel(event) {
    return PSYCHOLOGY_PHASE_LABELS[event && event.psychologyPhase] || "Isolation";
  }

  function getPhaseLabelFromKey(phaseKey) {
    return PSYCHOLOGY_PHASE_LABELS[phaseKey] || "Isolation";
  }

  function getAbstractLocationLabel(event) {
    return event.mapLabel || event.locationName;
  }

  function resolveStoryMood(event) {
    if (event.id === "sonya-apartment") {
      return "redemption";
    }

    if (event.phase === "The Murder") {
      return "rupture";
    }

    if (event.phase === "After the Murder") {
      return "aftermath";
    }

    return "foreboding";
  }

  function createChapterCardCopy(event) {
    switch (event.psychologyPhase) {
      case "rupture":
        return {
          eyebrow: "Psychological Phase",
          title: "Rupture",
          mood: "rupture"
        };
      case "separation":
        return {
          eyebrow: "Psychological Phase",
          title: "Separation",
          mood: "aftermath"
        };
      case "confession":
        return {
          eyebrow: "Psychological Phase",
          title: "Confession",
          mood: "redemption"
        };
      case "conflict":
        return {
          eyebrow: "Psychological Phase",
          title: "Conflict",
          mood: "foreboding"
        };
      case "isolation":
      default:
        return {
          eyebrow: "Psychological Phase",
          title: "Isolation",
          mood: "foreboding"
        };
    }
  }

  function inferMediaType(path) {
    const normalizedPath = path.toLowerCase();
    const extension = SUPPORTED_MEDIA_EXTENSIONS.find((suffix) => normalizedPath.endsWith(suffix));

    if (!extension) {
      return "unknown";
    }

    return VIDEO_MEDIA_EXTENSIONS.has(extension) ? "video" : "image";
  }

  function buildMediaCandidates(event) {
    if (Array.isArray(event.mediaFiles) && event.mediaFiles.length) {
      return event.mediaFiles.slice();
    }

    const slideNumber = Number(String(event.mediaBaseName || "").replace("slide", ""));
    const folderCandidates = SUPPORTED_MEDIA_EXTENSIONS.map(
      (extension) => `Slide ${slideNumber}/${event.mediaBaseName}${extension}`
    );
    const directCandidates = SUPPORTED_MEDIA_EXTENSIONS.map((extension) => `${event.mediaBaseName}${extension}`);

    return unique([...folderCandidates, ...directCandidates]);
  }

  function buildMediaItems(event) {
    let imageCount = 0;
    let videoCount = 0;

    return buildMediaCandidates(event)
      .map((path, index) => {
        const type = inferMediaType(path);

        if (type === "unknown") {
          return null;
        }

        let label = "";

        if (type === "video") {
          videoCount += 1;
          label = videoCount === 1 ? "Video" : `Video ${videoCount}`;
        } else {
          imageCount += 1;
          label = imageCount === 1 ? "Location" : imageCount === 2 ? "Character" : `Scene ${imageCount - 1}`;
        }

        return {
          id: `${event.id}-${index}`,
          path,
          src: encodeAssetPath(path),
          type,
          label
        };
      })
      .filter(Boolean);
  }

  function createElements() {
    return {
      pageElement: document.querySelector(".map-page"),
      mapElement: document.getElementById("map"),
      introElement: document.querySelector("[data-intro-screen]"),
      topTabsElement: document.querySelector("[data-top-tabs]"),
      topTabButtons: Array.from(document.querySelectorAll("[data-top-tab]")),
      abstractMapElement: document.querySelector("[data-abstract-map]"),
      abstractMapTrackElement: document.querySelector("[data-abstract-map-track]"),
      abstractMapViewportElement: document.querySelector("[data-abstract-map-viewport]"),
      launchButton: document.querySelector("[data-story-launch]"),
      launchLabelElement: document.querySelector("[data-story-launch-label]"),
      zoomOutButton: document.querySelector("[data-zoom-out]"),
      audioControlsElement: document.querySelector("[data-audio-controls]"),
      ambientToggleButton: document.querySelector("[data-ambient-toggle]"),
      ambientToggleLabelElement: document.querySelector("[data-ambient-toggle-label]"),
      audioVolumeInput: document.querySelector("[data-audio-volume]"),
      audioVolumeLabelElement: document.querySelector("[data-audio-volume-label]"),
      infoScreenElements: Array.from(document.querySelectorAll("[data-info-screen]")),
      themeButtons: Array.from(document.querySelectorAll("[data-theme-option]")),
      storyVeilElement: document.querySelector("[data-story-veil]"),
      chapterCardElement: document.querySelector("[data-chapter-card]"),
      chapterCardInnerElement: document.querySelector("[data-chapter-card-inner]"),
      chapterCardEyebrowElement: document.querySelector("[data-chapter-card-eyebrow]"),
      chapterCardTitleElement: document.querySelector("[data-chapter-card-title]"),
      storyModeElement: document.querySelector("[data-story-mode]"),
      storyPanelElement: document.querySelector("[data-story-panel]"),
      storyCountElement: document.querySelector("[data-story-count]"),
      storyPhaseElement: document.querySelector("[data-story-phase]"),
      storyContentElement: document.querySelector("[data-story-content]"),
      storyDayRangeElement: document.querySelector("[data-story-day-range]"),
      storyMediaFrameElement: document.querySelector("[data-story-media-frame]"),
      storyMediaStageElement: document.querySelector(".story-panel__media-stage"),
      storyMediaImageElement: document.querySelector("[data-story-media-image]"),
      storyMediaVideoElement: document.querySelector("[data-story-media-video]"),
      storyMediaGalleryElement: document.querySelector("[data-story-media-gallery]"),
      storyMediaPrevButton: document.querySelector("[data-story-media-prev]"),
      storyJumpElement: document.querySelector("[data-story-jump]"),
      storySoundButton: document.querySelector("[data-story-sound]"),
      storySoundIconElement: document.querySelector("[data-story-sound-icon]"),
      storySoundLabelElement: document.querySelector("[data-story-sound-label]"),
      storyMediaNextButton: document.querySelector("[data-story-media-next]"),
      storyMediaCounterElement: document.querySelector("[data-story-media-counter]"),
      storyMediaFallbackElement: document.querySelector("[data-story-media-fallback]"),
      storyBodyElement: document.querySelector("[data-story-body]"),
      storyDetailsBodyElement: document.querySelector("[data-story-details-body]"),
      storyReadingBoxElement: document.querySelector("[data-story-reading-box]"),
      storyLocationElement: document.querySelector("[data-story-location]"),
      storyAddressElement: document.querySelector("[data-story-address]"),
      storyDescriptionElement: document.querySelector("[data-story-description]"),
      storyDetailsElement: document.querySelector("[data-story-details]"),
      storyQuoteElement: document.querySelector("[data-story-quote]"),
      storyQuoteSourceElement: document.querySelector("[data-story-quote-source]"),
      storyAnalysisElement: document.querySelector("[data-story-analysis]"),
      storySourceLinkElement: document.querySelector("[data-story-source-link]"),
      storyTimelineRangeElement: document.querySelector("[data-story-timeline-range]"),
      storyTimelineMarkerElement: document.querySelector("[data-story-timeline-marker]"),
      storyExitButton: document.querySelector("[data-story-exit]"),
      storyBackButton: document.querySelector("[data-story-back]"),
      storyNextButton: document.querySelector("[data-story-next]"),
      placeholderElement: document.querySelector("[data-map-placeholder]"),
      placeholderTitleElement: document.querySelector("[data-map-placeholder-title]"),
      placeholderCopyElement: document.querySelector("[data-map-placeholder-copy]")
    };
  }

  /* Ambient audio controls */
  function createAmbientAudioController(elements) {
    if (
      !elements.ambientToggleButton ||
      !elements.ambientToggleLabelElement ||
      !elements.audioVolumeInput ||
      !elements.audioVolumeLabelElement
    ) {
      return Object.freeze({
        armFromInteraction() {},
        setAmbientMode() {},
        primeStorySoundForEvent() {},
        toggleMute() {},
        setStorySoundForEvent() {},
        syncStoryMediaAudio() {}
      });
    }

    const state = {
      currentMode: "map",
      hasInteraction: false,
      isMuted: false,
      volume: STORY_SOUND_DEFAULT_VOLUME,
      mapSoundPath: MAP_AMBIENT_SOUND_PATH,
      mapTrack: null,
      activeSceneEventId: null,
      activeSceneSoundPath: null,
      activeSceneTrack: null,
      activeVideoElement: null,
      unavailableSources: new Set(),
      fadeTimers: new WeakMap()
    };

    try {
      const storedMuteValue = globalScope.sessionStorage.getItem(AMBIENT_AUDIO_SESSION_KEY);
      if (storedMuteValue === "false") {
        state.isMuted = false;
      }
    } catch (error) {
      // Session storage is optional; keep the in-memory default if it is unavailable.
    }

    try {
      const storedVolumeValue = Number(globalScope.sessionStorage.getItem(STORY_AUDIO_VOLUME_SESSION_KEY));
      if (!Number.isNaN(storedVolumeValue) && storedVolumeValue) {
        state.volume = clamp(storedVolumeValue, STORY_SOUND_MIN_VOLUME, STORY_SOUND_MAX_VOLUME);
      }
    } catch (error) {
      // Session storage is optional; keep the in-memory default if it is unavailable.
    }

    function persistState() {
      try {
        globalScope.sessionStorage.setItem(AMBIENT_AUDIO_SESSION_KEY, String(state.isMuted));
        globalScope.sessionStorage.setItem(STORY_AUDIO_VOLUME_SESSION_KEY, String(state.volume));
      } catch (error) {
        // No-op when session storage is unavailable.
      }
    }

    function getActiveSceneEvent() {
      return STORY_EVENTS.find((event) => event.id === state.activeSceneEventId) || null;
    }

    function pauseTrack(track) {
      if (!track) {
        return;
      }

      track.pause();
    }

    function stopTrack(track) {
      if (!track) {
        return;
      }

      pauseTrack(track);
      track.currentTime = 0;
    }

    function clearFadeTimer(track) {
      const timerId = state.fadeTimers.get(track);

      if (timerId) {
        globalScope.clearInterval(timerId);
        state.fadeTimers.delete(track);
      }
    }

    function fadeTrackVolume(track, targetVolume, durationMs, { pauseOnComplete = false } = {}) {
      if (!track) {
        return Promise.resolve();
      }

      clearFadeTimer(track);

      const safeDuration = motionSafeDuration(durationMs);
      const clampedTarget = clamp(targetVolume, 0, STORY_SOUND_MAX_VOLUME);

      if (safeDuration === 0) {
        track.volume = clampedTarget;

        if (pauseOnComplete && clampedTarget === 0) {
          pauseTrack(track);
        }

        return Promise.resolve();
      }

      const frameMs = 50;
      const totalSteps = Math.max(1, Math.round(safeDuration / frameMs));
      const startVolume = Number(track.volume) || 0;
      let currentStep = 0;

      return new Promise((resolve) => {
        const timerId = globalScope.setInterval(() => {
          currentStep += 1;
          const progress = Math.min(currentStep / totalSteps, 1);
          track.volume = startVolume + ((clampedTarget - startVolume) * progress);

          if (progress >= 1) {
            clearFadeTimer(track);

            if (pauseOnComplete && clampedTarget === 0) {
              pauseTrack(track);
            }

            resolve();
          }
        }, frameMs);

        state.fadeTimers.set(track, timerId);
      });
    }

    async function safelyPlayTrack(track) {
      if (!track || !state.hasInteraction || state.isMuted) {
        return;
      }

      try {
        await track.play();
      } catch (error) {
        // Browser autoplay restrictions can still require a later interaction.
      }
    }

    function createSceneTrack(source) {
      if (!source || state.unavailableSources.has(source)) {
        return null;
      }

      const track = new globalScope.Audio(encodeAssetPath(source));
      track.loop = true;
      track.preload = "auto";
      track.volume = 0;
      track.addEventListener("error", () => {
        state.unavailableSources.add(source);

        if (state.activeSceneSoundPath === source) {
          state.activeSceneSoundPath = null;
          state.activeSceneTrack = null;
          renderAudioControls();
        }
      });

      return track;
    }

    function setVideoVolume() {
      if (!state.activeVideoElement) {
        return;
      }

      state.activeVideoElement.muted = state.isMuted;
      state.activeVideoElement.volume = state.isMuted ? 0 : state.volume;
    }

    function resolveSceneTargetVolume(event) {
      const soundBoost = Number(event?.soundVolumeBoost);
      const volumeBoost = Number.isFinite(soundBoost) && soundBoost > 0 ? soundBoost : 1;

      return clamp(state.volume * volumeBoost, STORY_SOUND_MIN_VOLUME, STORY_SOUND_MAX_VOLUME);
    }

    function resolveSceneFadeDuration(event) {
      const configuredDuration = Number(event?.soundFadeInMs);

      if (Number.isFinite(configuredDuration) && configuredDuration >= 0) {
        return configuredDuration;
      }

      return STORY_SOUND_FADE_MS;
    }

    function hasMapAmbientAudio() {
      return Boolean(state.mapSoundPath) && !state.unavailableSources.has(state.mapSoundPath);
    }

    function renderAudioControls() {
      const hasMapAudio = state.currentMode === "map" && Boolean(state.mapSoundPath);
      const hasSceneAudio = Boolean(state.activeSceneSoundPath);
      const hasVideoAudio = Boolean(state.activeVideoElement);
      const isAudioUnavailable = hasMapAudio
        ? state.unavailableSources.has(state.mapSoundPath)
        : hasSceneAudio && state.unavailableSources.has(state.activeSceneSoundPath);
      const hasAnyAudio = hasMapAudio || hasSceneAudio || hasVideoAudio;
      const isEnabled = !state.isMuted && hasAnyAudio && !isAudioUnavailable;

      elements.audioVolumeInput.value = String(Math.round(state.volume * 100));
      elements.audioVolumeLabelElement.textContent = `${Math.round(state.volume * 100)}%`;
      elements.audioVolumeInput.disabled = !hasAnyAudio;
      elements.ambientToggleButton.disabled = !hasAnyAudio;
      elements.ambientToggleButton.dataset.audioState = hasMapAudio
        ? isAudioUnavailable
          ? "missing"
          : isEnabled
            ? "playing"
            : "muted"
        : !hasSceneAudio
        ? hasVideoAudio
          ? state.isMuted ? "muted" : "playing"
          : "idle"
        : isAudioUnavailable
          ? "missing"
          : isEnabled
            ? "playing"
            : "muted";
      elements.ambientToggleButton.setAttribute("aria-pressed", String(isEnabled));
      elements.ambientToggleButton.title = hasMapAudio
        ? isAudioUnavailable
          ? "The map ambience file could not be loaded."
          : state.isMuted
            ? "Map ambience is muted."
            : "Map ambience is playing."
        : !hasSceneAudio
        ? hasVideoAudio
          ? state.isMuted
            ? "Video sound is muted."
            : "Video sound is playing."
          : "This slide does not have a dedicated sound file."
        : isAudioUnavailable
          ? "The sound file for this slide could not be loaded."
          : state.isMuted
            ? "Story sound is muted."
            : "Story sound is playing.";
      elements.ambientToggleLabelElement.textContent = hasMapAudio
        ? state.isMuted ? "Sound Off" : "Sound On"
        : !hasSceneAudio
        ? hasVideoAudio
          ? state.isMuted ? "Sound Off" : "Sound On"
          : "No Sound"
        : isAudioUnavailable
          ? "Audio Missing"
          : state.isMuted
            ? "Sound Off"
            : "Sound On";
    }

    function stopActiveSceneTrack({ resetTime = false } = {}) {
      if (!state.activeSceneTrack) {
        return;
      }

      clearFadeTimer(state.activeSceneTrack);
      stopTrack(state.activeSceneTrack);

      if (resetTime) {
        state.activeSceneTrack.currentTime = 0;
      }
    }

    function stopMapTrack({ resetTime = false } = {}) {
      if (!state.mapTrack) {
        return;
      }

      clearFadeTimer(state.mapTrack);
      stopTrack(state.mapTrack);

      if (resetTime) {
        state.mapTrack.currentTime = 0;
      }
    }

    async function stopSceneSound({ fade = true, resetTime = false } = {}) {
      if (!state.activeSceneTrack) {
        return;
      }

      const trackToStop = state.activeSceneTrack;
      state.activeSceneTrack = null;

      if (fade) {
        await fadeTrackVolume(trackToStop, 0, STORY_SOUND_FADE_MS, {
          pauseOnComplete: true
        });
      } else {
        stopTrack(trackToStop);
      }

      if (resetTime) {
        trackToStop.currentTime = 0;
      }
    }

    async function stopMapSound({ fade = true, resetTime = false } = {}) {
      if (!state.mapTrack) {
        return;
      }

      const trackToStop = state.mapTrack;
      state.mapTrack = null;

      if (fade) {
        await fadeTrackVolume(trackToStop, 0, STORY_SOUND_FADE_MS, {
          pauseOnComplete: true
        });
      } else {
        stopTrack(trackToStop);
      }

      if (resetTime) {
        trackToStop.currentTime = 0;
      }
    }

    async function playMapSound() {
      if (!hasMapAmbientAudio()) {
        renderAudioControls();
        return;
      }

      if (state.mapTrack) {
        if (state.isMuted) {
          await fadeTrackVolume(state.mapTrack, 0, STORY_SOUND_FADE_MS, {
            pauseOnComplete: true
          });
        } else {
          if (state.mapTrack.paused && state.hasInteraction) {
            await safelyPlayTrack(state.mapTrack);
          }

          await fadeTrackVolume(state.mapTrack, state.volume, STORY_SOUND_FADE_MS);
        }

        renderAudioControls();
        return;
      }

      const nextTrack = createSceneTrack(state.mapSoundPath);

      if (!nextTrack) {
        renderAudioControls();
        return;
      }

      await safelyPlayTrack(nextTrack);

      state.mapTrack = nextTrack;

      if (state.isMuted) {
        nextTrack.volume = 0;
      } else {
        await fadeTrackVolume(nextTrack, state.volume, STORY_SOUND_FADE_MS);
      }

      renderAudioControls();
    }

    async function playSceneSound(source, event = null) {
      if (!source || state.unavailableSources.has(source)) {
        renderAudioControls();
        return;
      }

      const nextTrack = createSceneTrack(source);

      if (!nextTrack) {
        renderAudioControls();
        return;
      }

      await safelyPlayTrack(nextTrack);

      const previousTrack = state.activeSceneTrack;
      state.activeSceneTrack = nextTrack;

      if (previousTrack && previousTrack !== nextTrack) {
        fadeTrackVolume(previousTrack, 0, STORY_SOUND_FADE_MS, {
          pauseOnComplete: true
        }).then(() => {
          stopTrack(previousTrack);
        });
      }

      if (state.isMuted) {
        nextTrack.volume = 0;
      } else {
        await fadeTrackVolume(
          nextTrack,
          resolveSceneTargetVolume(event),
          resolveSceneFadeDuration(event)
        );
      }

      renderAudioControls();
    }

    function armFromInteraction() {
      if (!state.hasInteraction) {
        state.hasInteraction = true;
      }

      if (state.isMuted) {
        return;
      }

      if (state.currentMode === "map") {
        playMapSound();
        return;
      }

      if (!state.activeSceneSoundPath) {
        return;
      }

      if (state.activeVideoElement) {
        setVideoVolume();
        renderAudioControls();
        return;
      }

      if (state.activeSceneTrack) {
        state.activeSceneTrack.volume = 0;

        safelyPlayTrack(state.activeSceneTrack).then(() => {
          const activeEvent = getActiveSceneEvent();
          fadeTrackVolume(
            state.activeSceneTrack,
            resolveSceneTargetVolume(activeEvent),
            resolveSceneFadeDuration(activeEvent)
          );
        });

        renderAudioControls();
        return;
      }

      const activeEvent = getActiveSceneEvent();
      playSceneSound(state.activeSceneSoundPath, activeEvent);
    }

    function setAmbientMode(mode) {
      state.currentMode = mode === "story" ? "story" : "map";
      if (state.currentMode === "map") {
        state.activeVideoElement = null;
        state.activeSceneEventId = null;
        state.activeSceneSoundPath = null;
        stopSceneSound({
          fade: true,
          resetTime: true
        });
        if (!state.isMuted) {
          playMapSound();
        }
      } else if (!state.isMuted && state.activeSceneSoundPath && !state.activeSceneTrack) {
        stopMapSound({
          fade: true,
          resetTime: false
        });
        const activeEvent = getActiveSceneEvent();
        playSceneSound(state.activeSceneSoundPath, activeEvent);
      } else if (state.currentMode === "story") {
        stopMapSound({
          fade: true,
          resetTime: false
        });
      }

      setVideoVolume();
      renderAudioControls();
    }

    function toggleMute() {
      if (!hasMapAmbientAudio() && !state.activeSceneSoundPath && !state.activeVideoElement) {
        renderAudioControls();
        return;
      }

      state.isMuted = !state.isMuted;
      persistState();

      if (state.isMuted) {
        stopActiveSceneTrack();
        stopMapTrack();
      } else {
        armFromInteraction();
      }

      setVideoVolume();
      renderAudioControls();
    }

    async function setStorySoundForEvent(event, activeMediaItem = null) {
      const nextSource = Array.isArray(event?.soundFiles) && event.soundFiles.length
        ? event.soundFiles[0]
        : null;
      const isVideoFocused = activeMediaItem?.type === "video";
      const previousSource = state.activeSceneSoundPath;
      const currentTrackMatchesNextSource = previousSource === nextSource;

      state.activeSceneEventId = event?.id || null;
      state.activeSceneSoundPath = nextSource;

      if (state.currentMode !== "story" || !nextSource || isVideoFocused) {
        await stopSceneSound({
          fade: true,
          resetTime: true
        });
        renderAudioControls();
        return;
      }

      if (state.activeSceneTrack && currentTrackMatchesNextSource) {
        if (state.isMuted) {
          await fadeTrackVolume(state.activeSceneTrack, 0, STORY_SOUND_FADE_MS, {
            pauseOnComplete: true
          });
        } else {
          if (state.activeSceneTrack.paused && state.hasInteraction) {
            await safelyPlayTrack(state.activeSceneTrack);
          }

          await fadeTrackVolume(
            state.activeSceneTrack,
            resolveSceneTargetVolume(event),
            resolveSceneFadeDuration(event)
          );
        }

        renderAudioControls();
        return;
      }

      await playSceneSound(nextSource, event);
    }

    function primeStorySoundForEvent(event) {
      if (state.currentMode !== "story" || !event?.soundLeadInMs) {
        return;
      }

      // Positive soundLeadInMs opts a scene into an early crossfade as the panel transition begins.
      setStorySoundForEvent(event).catch(() => {
        // If the browser delays playback, the normal slide render will retry cleanly.
      });
    }

    async function syncStoryMediaAudio(activeMediaItem, videoElement, event) {
      state.activeVideoElement = activeMediaItem?.type === "video" ? (videoElement || null) : null;
      setVideoVolume();

      if (state.currentMode !== "story") {
        renderAudioControls();
        return;
      }

      if (activeMediaItem?.type === "video") {
        await stopSceneSound({
          fade: true,
          resetTime: false
        });
        renderAudioControls();
        return;
      }

      await setStorySoundForEvent(event, activeMediaItem);
    }

    elements.ambientToggleButton.addEventListener("click", () => {
      armFromInteraction();
      toggleMute();
    });

    elements.audioVolumeInput.addEventListener("input", () => {
      state.volume = clamp(
        Number(elements.audioVolumeInput.value) / 100,
        STORY_SOUND_MIN_VOLUME,
        STORY_SOUND_MAX_VOLUME
      );
      persistState();

      if (state.activeSceneTrack && !state.isMuted) {
        const activeEvent = getActiveSceneEvent();
        fadeTrackVolume(
          state.activeSceneTrack,
          resolveSceneTargetVolume(activeEvent),
          STORY_SOUND_FADE_MS
        );
      }

      if (state.mapTrack && !state.isMuted) {
        fadeTrackVolume(state.mapTrack, state.volume, STORY_SOUND_FADE_MS);
      }

      setVideoVolume();
      renderAudioControls();
    });

    document.addEventListener("pointerdown", () => {
      if (!state.hasInteraction) {
        armFromInteraction();
      }
    }, { passive: true });

    renderAudioControls();

    return Object.freeze({
      armFromInteraction,
      setAmbientMode,
      primeStorySoundForEvent,
      toggleMute,
      setStorySoundForEvent,
      syncStoryMediaAudio
    });
  }

  /* Optional interstitial chapter cards between major phases */
  function createChapterCardController(elements) {
    if (
      !elements.chapterCardElement ||
      !elements.chapterCardInnerElement ||
      !elements.chapterCardEyebrowElement ||
      !elements.chapterCardTitleElement
    ) {
      return Object.freeze({
        async show() {}
      });
    }

    async function show(event) {
      if (!CHAPTER_CARD_ENABLED) {
        return;
      }

      const cardCopy = createChapterCardCopy(event);
      elements.chapterCardEyebrowElement.textContent = cardCopy.eyebrow;
      elements.chapterCardTitleElement.textContent = cardCopy.title;
      elements.chapterCardElement.dataset.mood = cardCopy.mood;
      elements.chapterCardInnerElement.dataset.mood = cardCopy.mood;
      elements.chapterCardElement.hidden = false;

      globalScope.requestAnimationFrame(() => {
        elements.chapterCardElement.classList.add("is-visible");
      });

      await wait(motionSafeDuration(CHAPTER_CARD_HOLD_MS));

      elements.chapterCardElement.classList.remove("is-visible");
      await wait(motionSafeDuration(CHAPTER_CARD_FADE_MS));
      elements.chapterCardElement.hidden = true;
    }

    return Object.freeze({
      show
    });
  }

  function createAbstractMapController(elements) {
    if (!elements.abstractMapElement || !elements.abstractMapTrackElement) {
      return Object.freeze({
        setStoryOpenHandler() {},
        show() {},
        hide() {},
        markVisited() {},
        setActive() {},
        clearActive() {},
        resetVisited() {}
      });
    }

    const state = {
      visitedSlides: new Set(),
      activeSlideIndex: null,
      storyOpenHandler: null,
      nodeRecords: new Map()
    };

    function scrollNodeIntoView(nodeButton) {
      if (!nodeButton || typeof nodeButton.scrollIntoView !== "function") {
        return;
      }

      nodeButton.scrollIntoView({
        behavior: PREFERS_REDUCED_MOTION ? "auto" : "smooth",
        block: "nearest",
        inline: "center"
      });
    }

    function updateNodeState(slideIndex) {
      const nodeRecord = state.nodeRecords.get(slideIndex);

      if (!nodeRecord) {
        return;
      }

      const isVisited = state.visitedSlides.has(slideIndex);
      const isActive = state.activeSlideIndex === slideIndex;

      nodeRecord.button.classList.toggle("is-visited", isVisited);
      nodeRecord.button.classList.toggle("is-active", isActive);
      nodeRecord.card.classList.toggle("is-visited", isVisited);
      nodeRecord.card.classList.toggle("is-active", isActive);

      if (isActive) {
        scrollNodeIntoView(nodeRecord.button);
      }
    }

    function updateAllNodeStates() {
      state.nodeRecords.forEach((_, slideIndex) => {
        updateNodeState(slideIndex);
      });
    }

    function buildTimeline() {
      const groupsFragment = document.createDocumentFragment();
      const groupsElement = document.createElement("div");
      groupsElement.className = "abstract-map__groups";

      ABSTRACT_PHASE_ORDER.forEach((phaseKey) => {
        const phaseEvents = STORY_EVENTS
          .map((event, index) => ({ event, slideIndex: index + 1 }))
          .filter(({ event }) => event.psychologyPhase === phaseKey);

        if (!phaseEvents.length) {
          return;
        }

        const groupElement = document.createElement("section");
        groupElement.className = `abstract-group phase-${phaseKey}`;

        const headerElement = document.createElement("header");
        headerElement.className = "abstract-group__header";
        headerElement.textContent = getPhaseLabelFromKey(phaseKey);
        groupElement.append(headerElement);

        const eventsElement = document.createElement("div");
        eventsElement.className = "abstract-group__events";

        phaseEvents.forEach(({ event, slideIndex }) => {
          const cardElement = document.createElement("article");
          cardElement.className = "abstract-node-card";

          const nodeButton = document.createElement("button");
          nodeButton.className = `abstract-node phase-${phaseKey}`;
          nodeButton.type = "button";
          nodeButton.dataset.slideIndex = String(slideIndex);
          nodeButton.setAttribute("aria-label", `Open slide ${slideIndex}: ${event.locationName}`);
          nodeButton.innerHTML = `<span class="abstract-node__number">${slideIndex}</span>`;
          nodeButton.addEventListener("click", () => {
            if (typeof state.storyOpenHandler === "function") {
              state.storyOpenHandler(slideIndex - 1);
            }
          });

          const copyElement = document.createElement("div");
          copyElement.className = "abstract-node-card__copy";
          copyElement.innerHTML = `
            <p class="abstract-node-card__title">${event.locationName}</p>
            <p class="abstract-node-card__location">${getAbstractLocationLabel(event)}</p>
          `;

          cardElement.append(nodeButton, copyElement);
          eventsElement.append(cardElement);
          state.nodeRecords.set(slideIndex, {
            button: nodeButton,
            card: cardElement
          });
        });

        groupElement.append(eventsElement);
        groupsElement.append(groupElement);
      });

      groupsFragment.append(groupsElement);
      elements.abstractMapTrackElement.replaceChildren(groupsFragment);
      updateAllNodeStates();
    }

    buildTimeline();

    return Object.freeze({
      setStoryOpenHandler(handler) {
        state.storyOpenHandler = typeof handler === "function" ? handler : null;
      },
      show() {
        elements.abstractMapElement.hidden = false;
        globalScope.requestAnimationFrame(() => {
          elements.abstractMapElement.classList.add("is-visible");
        });
      },
      hide() {
        elements.abstractMapElement.classList.remove("is-visible");
        elements.abstractMapElement.hidden = true;
      },
      markVisited(slideIndex) {
        if (!Number.isInteger(slideIndex)) {
          return;
        }

        state.visitedSlides.add(slideIndex);
        updateNodeState(slideIndex);
      },
      setActive(slideIndex) {
        state.activeSlideIndex = Number.isInteger(slideIndex) ? slideIndex : null;
        updateAllNodeStates();
      },
      clearActive() {
        state.activeSlideIndex = null;
        updateAllNodeStates();
      },
      resetVisited() {
        state.visitedSlides.clear();
        updateAllNodeStates();
      }
    });
  }

  function createStoryController(
    elements,
    mapController,
    audioController,
    chapterCardController,
    auxiliaryControllers = {}
  ) {
    const abstractMapController = auxiliaryControllers.abstractMapController || null;
    const questController = auxiliaryControllers.questController || null;
    const epilogueController = auxiliaryControllers.epilogueController || null;
    const state = {
      currentIndex: 0,
      isBusy: false,
      hasCompletedSequence: false,
      entryMode: STORY_ENTRY_MODE.guided,
      mediaItems: [],
      activeMediaIndex: 0,
      mediaRequestToken: 0,
      keepNotesOpen: false,
      jumpButtons: []
    };

    // The little figure on the story "street": stands and smokes, and walks
    // left to right while the reader is about to press Next.
    const walkerElement = document.querySelector("[data-story-walker]");
    const walkerFacingElement = document.querySelector("[data-story-walker-facing]");

    if (walkerFacingElement && globalScope.MysteriousFigure) {
      walkerFacingElement.innerHTML = globalScope.MysteriousFigure.createFigureSvg({
        className: "mystery-figure--street"
      });
    }

    // On every slide the figure starts at the left and slowly strolls (still
    // smoking) to the Next button, then waits there until the reader moves on.
    // The figure mirrors Raskolnikov's state of mind at key scenes: nervous
    // (no cigarette, quick jittery steps) around the murder and the police
    // station, and quiet and reverent (tipping his hat) at Sonya's.
    const WALKER_MOODS = Object.freeze({
      "moneylenders-residence": "nervous",
      "police-station": "nervous",
      "sonya-apartment": "reverent"
    });
    let footstepTimer = null;

    function stopFootsteps() {
      globalScope.clearInterval(footstepTimer);
      footstepTimer = null;
    }

    function startFootsteps(intervalMs) {
      stopFootsteps();
      footstepTimer = globalScope.setInterval(() => {
        const isVisible = elements.storyModeElement && !elements.storyModeElement.hidden;

        if (!isVisible || !walkerElement || !walkerElement.classList.contains("is-walking")) {
          stopFootsteps();
          return;
        }

        if (soundEffects) {
          soundEffects.step();
        }
      }, intervalMs);
    }

    function resetStreetWalker() {
      if (!walkerElement) {
        return;
      }

      const mood = WALKER_MOODS[getCurrentEvent().id] || "calm";
      walkerElement.dataset.mood = mood;

      walkerElement.classList.add("is-resetting");
      walkerElement.classList.remove("is-walking", "is-waiting", "is-returning");
      void walkerElement.offsetWidth;
      walkerElement.classList.remove("is-resetting");

      // Walk at a steady, unhurried pace that matches the stride animation,
      // so he takes real steps instead of gliding.
      const street = walkerElement.parentElement;
      const distance = street
        ? Math.max(0, street.clientWidth - walkerElement.offsetWidth * 1.3 - 12)
        : 0;
      const speed = mood === "nervous" ? STREET_WALK_SPEED_PX_PER_S * 1.6 : STREET_WALK_SPEED_PX_PER_S;
      walkerElement.style.setProperty("--walk-duration", `${Math.max(4, distance / speed)}s`);

      globalScope.requestAnimationFrame(() => {
        walkerElement.classList.add("is-walking");
        startFootsteps(mood === "nervous" ? 300 : 450);
      });
    }

    if (walkerElement) {
      walkerElement.addEventListener("transitionend", (transitionEvent) => {
        if (transitionEvent.propertyName === "left" && walkerElement.classList.contains("is-walking")) {
          walkerElement.classList.remove("is-walking");
          walkerElement.classList.add("is-waiting");
          stopFootsteps();
        }
      });
    }

    // Remember the last slide read so the Start button can offer "Continue".
    function readSavedProgress() {
      try {
        const value = Number(globalScope.localStorage.getItem(STORY_PROGRESS_KEY));
        return Number.isInteger(value) && value > 0 && value < STORY_EVENTS.length ? value : 0;
      } catch (error) {
        return 0;
      }
    }

    function saveProgress(index) {
      try {
        if (index > 0) {
          globalScope.localStorage.setItem(STORY_PROGRESS_KEY, String(index));
        } else {
          globalScope.localStorage.removeItem(STORY_PROGRESS_KEY);
        }
      } catch (error) {
        // Storage can be unavailable (private mode); progress is optional.
      }
    }

    // Row of numbered dots, one per point, coloured by phase.
    function buildJumpBar() {
      if (!elements.storyJumpElement) {
        return;
      }

      elements.storyJumpElement.replaceChildren();
      state.jumpButtons = STORY_EVENTS.map((storyEvent, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `story-jump__dot phase-${storyEvent.psychologyPhase || "isolation"}`;
        button.textContent = String(index + 1);
        button.title = `${index + 1}. ${storyEvent.locationName}`;
        button.setAttribute("aria-label", `Go to point ${index + 1}: ${storyEvent.locationName}`);
        button.addEventListener("click", () => {
          if (!state.isBusy && index !== state.currentIndex) {
            transitionSlide(index);
          }
        });
        elements.storyJumpElement.append(button);
        return button;
      });
    }

    function updateJumpBar() {
      state.jumpButtons.forEach((button, index) => {
        const isCurrent = index === state.currentIndex;
        button.classList.toggle("is-current", isCurrent);
        button.disabled = state.isBusy;
        if (isCurrent) {
          button.setAttribute("aria-current", "step");
        } else {
          button.removeAttribute("aria-current");
        }
      });
    }

    function normalizeStoryIndex(index) {
      if (!Number.isInteger(index)) {
        return 0;
      }

      return Math.min(Math.max(index, 0), STORY_EVENTS.length - 1);
    }

    function getCurrentEvent() {
      return STORY_EVENTS[state.currentIndex];
    }

    function updateTimeline(event) {
      const timelineWidth = Math.max(0, event.timelineEndDay - event.timelineStartDay);
      const rangeLeft = ((event.timelineStartDay - 1) / (STORY_TIMELINE_DAYS - 1)) * 100;
      const rangeWidth = (timelineWidth / (STORY_TIMELINE_DAYS - 1)) * 100;
      const markerLeft = ((event.timelineEndDay - 1) / (STORY_TIMELINE_DAYS - 1)) * 100;

      elements.storyTimelineRangeElement.style.left = `${rangeLeft}%`;
      elements.storyTimelineRangeElement.style.width = `${rangeWidth}%`;
      elements.storyTimelineMarkerElement.style.left = `${markerLeft}%`;
    }

    function applyStoryMood(event) {
      const mood = resolveStoryMood(event);
      const phase = slugifyLabel(event.phase);

      elements.storyModeElement.dataset.mood = mood;
      elements.storyPanelElement.dataset.mood = mood;
      elements.storyPanelElement.dataset.phase = phase;
      elements.storyModeElement.dataset.psychPhase = event.psychologyPhase || "isolation";
      elements.pageElement.dataset.storyMood = mood;
    }

    function updateLaunchLabel() {
      if (!elements.launchLabelElement) {
        return;
      }

      const savedIndex = readSavedProgress();

      if (savedIndex > 0) {
        elements.launchLabelElement.textContent = `Continue · ${savedIndex + 1}/${STORY_EVENTS.length}`;
        return;
      }

      elements.launchLabelElement.textContent = state.hasCompletedSequence ? "Replay" : "Start";
    }

    function syncMapStoryState({ pulseActiveMarker = true, animateMapFocus = true } = {}) {
      const slideIndex = state.currentIndex + 1;

      mapController.focusStorySlide(slideIndex, {
        animate: animateMapFocus
      });
      mapController.markPhaseMarkerVisited(slideIndex);
      mapController.setActivePhaseMarker(slideIndex, {
        pulse: pulseActiveMarker
      });
      if (abstractMapController) {
        abstractMapController.markVisited(slideIndex);
        abstractMapController.setActive(slideIndex);
      }

      if (state.entryMode === STORY_ENTRY_MODE.guided) {
        mapController.renderPhasePath();
        mapController.updatePhasePathProgress(slideIndex);
        return;
      }

      mapController.clearStoryPath();
    }

    // Wait for the story shell to reach the next painted layout before asking
    // the browser to reveal another layer of content inside it.
    function waitForStoryPaint() {
      return new Promise((resolve) => {
        globalScope.requestAnimationFrame(() => {
          globalScope.requestAnimationFrame(resolve);
        });
      });
    }

    function updateNavigationState() {
      const isFirstSlide = state.currentIndex === 0;
      const isLastSlide = state.currentIndex === STORY_EVENTS.length - 1;

      elements.storyExitButton.disabled = state.isBusy;
      elements.storyBackButton.disabled = state.isBusy || isFirstSlide;
      elements.storyNextButton.disabled = state.isBusy;
      elements.storyNextButton.textContent = isLastSlide ? "Finish" : "Next";
      updateJumpBar();
    }

    function setStagePresentation(type, source = "") {
      elements.storyMediaStageElement.dataset.stageMedia = type;

      if (type === "image" && source) {
        elements.storyMediaStageElement.style.setProperty("--story-stage-image", `url("${source}")`);
        return;
      }

      elements.storyMediaStageElement.style.removeProperty("--story-stage-image");
    }

    function updateMediaGallerySelection() {
      const total = state.mediaItems.length;
      const hasMultiple = total > 1;

      if (elements.storyMediaPrevButton) {
        elements.storyMediaPrevButton.hidden = !hasMultiple;
      }

      if (elements.storyMediaNextButton) {
        elements.storyMediaNextButton.hidden = !hasMultiple;
      }

      if (elements.storyMediaCounterElement) {
        elements.storyMediaCounterElement.hidden = !hasMultiple;
        const activeItem = state.mediaItems[state.activeMediaIndex];
        elements.storyMediaCounterElement.textContent = hasMultiple
          ? `${activeItem ? activeItem.label : "Photo"} · ${state.activeMediaIndex + 1} of ${total}`
          : "";
      }
    }

    // The thumbnail strip has been replaced by arrows on the sides of the
    // photo, so the gallery container stays hidden.
    function renderMediaGallery() {
      elements.storyMediaGalleryElement.replaceChildren();
      elements.storyMediaGalleryElement.hidden = true;
      updateMediaGallerySelection();
    }

    function stepMedia(direction) {
      const total = state.mediaItems.length;

      if (total <= 1) {
        return;
      }

      state.activeMediaIndex = (state.activeMediaIndex + direction + total) % total;
      updateMediaGallerySelection();
      renderActiveMedia();
    }

    // Warm the browser cache with every photo for this point so switching
    // between them with the arrows is instant.
    function preloadMediaItems() {
      state.mediaItems.forEach((item) => {
        if (item.type === "image") {
          const preloadImage = new Image();
          preloadImage.src = item.src;
        }
      });
    }

    function resetMediaElements() {
      elements.storyMediaImageElement.onload = null;
      elements.storyMediaImageElement.onerror = null;
      elements.storyMediaImageElement.hidden = true;
      elements.storyMediaImageElement.removeAttribute("src");
      elements.storyMediaImageElement.alt = "";

      elements.storyMediaVideoElement.onloadeddata = null;
      elements.storyMediaVideoElement.onerror = null;
      elements.storyMediaVideoElement.pause();
      elements.storyMediaVideoElement.hidden = true;
      elements.storyMediaVideoElement.removeAttribute("src");
      elements.storyMediaVideoElement.load();

      elements.storyMediaFallbackElement.hidden = true;
      elements.storyMediaFrameElement.dataset.mediaState = "loading";
      setStagePresentation("none");
    }

    function showMediaFallback() {
      resetMediaElements();
      elements.storyMediaFallbackElement.hidden = false;
      elements.storyMediaFrameElement.dataset.mediaState = "fallback";
    }

    function loadMediaItem(index, token) {
      if (token !== state.mediaRequestToken) {
        return;
      }

      const item = state.mediaItems[index];

      if (!item) {
        showMediaFallback();
        return;
      }

      if (item.type === "video") {
        resetMediaElements();

        elements.storyMediaVideoElement.onloadeddata = () => {
          if (token !== state.mediaRequestToken) {
            return;
          }

          elements.storyMediaVideoElement.onloadeddata = null;
          elements.storyMediaVideoElement.onerror = null;
          elements.storyMediaVideoElement.hidden = false;
          elements.storyMediaFrameElement.dataset.mediaState = "video";
          setStagePresentation("video");
        };

        elements.storyMediaVideoElement.onerror = () => {
          elements.storyMediaVideoElement.onloadeddata = null;
          elements.storyMediaVideoElement.onerror = null;
          const nextIndex = state.activeMediaIndex + 1;

          if (nextIndex < state.mediaItems.length) {
            state.activeMediaIndex = nextIndex;
            renderMediaGallery();
            renderActiveMedia();
            return;
          }

          showMediaFallback();
        };

        elements.storyMediaVideoElement.src = item.src;
        elements.storyMediaVideoElement.load();
        return;
      }

      if (item.type === "image") {
        resetMediaElements();

        elements.storyMediaImageElement.onload = () => {
          if (token !== state.mediaRequestToken) {
            return;
          }

          elements.storyMediaImageElement.onload = null;
          elements.storyMediaImageElement.onerror = null;
          elements.storyMediaImageElement.hidden = false;
          elements.storyMediaFrameElement.dataset.mediaState = "image";
          setStagePresentation("image", item.src);
          elements.storyMediaImageElement.classList.remove("is-entering");
          void elements.storyMediaImageElement.offsetWidth;
          elements.storyMediaImageElement.classList.add("is-entering");
        };

        elements.storyMediaImageElement.onerror = () => {
          elements.storyMediaImageElement.onload = null;
          elements.storyMediaImageElement.onerror = null;
          const nextIndex = state.activeMediaIndex + 1;

          if (nextIndex < state.mediaItems.length) {
            state.activeMediaIndex = nextIndex;
            renderMediaGallery();
            renderActiveMedia();
            return;
          }

          showMediaFallback();
        };

        elements.storyMediaImageElement.alt = `${item.label} image for ${getCurrentEvent().locationName}`;
        elements.storyMediaImageElement.src = item.src;
        return;
      }
    }

    function renderActiveMedia() {
      state.mediaRequestToken += 1;
      const token = state.mediaRequestToken;
      const activeMediaItem = state.mediaItems[state.activeMediaIndex] || null;

      if (!state.mediaItems.length) {
        audioController.syncStoryMediaAudio(null, elements.storyMediaVideoElement, getCurrentEvent());
        showMediaFallback();
        return;
      }

      updateMediaGallerySelection();
      audioController.syncStoryMediaAudio(
        activeMediaItem,
        elements.storyMediaVideoElement,
        getCurrentEvent()
      );
      loadMediaItem(state.activeMediaIndex, token);
    }

    function renderMedia(event) {
      state.mediaItems = buildMediaItems(event);
      state.activeMediaIndex = 0;
      preloadMediaItems();
      renderMediaGallery();
      renderActiveMedia();
    }

    function renderStoryNotes(event) {
      const hasQuote = Boolean(event.quote);
      const hasAnalysis = Boolean(event.analysis);
      const hasSourceUrl = Boolean(event.sourceUrl);
      const hasExpandableContent = hasQuote || hasAnalysis || hasSourceUrl;

      if (!elements.storyDetailsElement) {
        return;
      }

      // Keep the tab the way the reader last left it (open stays open).
      elements.storyDetailsElement.open = state.keepNotesOpen && hasExpandableContent;
      elements.storyDetailsElement.hidden = !hasExpandableContent;

      if (!hasExpandableContent) {
        return;
      }

      elements.storyQuoteElement.textContent = event.quote || "";
      elements.storyQuoteSourceElement.replaceChildren();
      elements.storyAnalysisElement.textContent = event.analysis || "";

      // Quote caption: "Source: Crime and Punishment (PDF) · Part 1, Chapter 3"
      if (hasSourceUrl || event.quoteSource) {
        if (hasSourceUrl) {
          const sourceLink = document.createElement("a");
          sourceLink.className = "story-panel__quote-link";
          sourceLink.href = event.sourceUrl;
          sourceLink.target = "_blank";
          sourceLink.rel = "noreferrer";
          sourceLink.textContent = "Fyodor Dostoevsky, Crime and Punishment (PDF)";
          elements.storyQuoteSourceElement.append("Source: ", sourceLink);
        }

        if (event.quoteSource) {
          elements.storyQuoteSourceElement.append(
            hasSourceUrl ? ` · ${event.quoteSource}` : event.quoteSource
          );
        }

        elements.storyQuoteSourceElement.hidden = false;
      } else {
        elements.storyQuoteSourceElement.hidden = true;
      }

      // The source now lives in the quote caption, so the old bottom link is unused.
      elements.storySourceLinkElement.hidden = true;
      elements.storySourceLinkElement.removeAttribute("href");
    }

    // Show the "Scroll for more" hint while the reading box has text below.
    // Fit the quote/analysis box into the space left in the text column, so it
    // becomes its own scroll area instead of being clipped. This is measured
    // in JS because browsers wrap <details> content in an internal box that
    // breaks CSS height chains.
    function fitReadingBox() {
      const box = elements.storyReadingBoxElement;
      const column = elements.storyBodyElement;
      const details = elements.storyDetailsElement;

      if (!box || !column) {
        return;
      }

      box.style.maxHeight = "";

      if (!details || !details.open || globalScope.innerWidth <= 720) {
        return;
      }

      const columnRect = column.getBoundingClientRect();
      const boxRect = box.getBoundingClientRect();
      const columnStyle = globalScope.getComputedStyle(column);
      const bottomPadding = parseFloat(columnStyle.paddingBottom) || 0;
      const columnBorder = parseFloat(columnStyle.borderBottomWidth) || 0;
      const available = columnRect.bottom - columnBorder - bottomPadding - boxRect.top - 4;

      box.style.maxHeight = `${Math.max(180, Math.floor(available))}px`;
    }

    function updateReadingMoreHint() {
      const box = elements.storyReadingBoxElement;
      const body = elements.storyDetailsBodyElement;

      if (!box || !body) {
        return;
      }


      const hasMore = box.scrollHeight - box.clientHeight - box.scrollTop > 8;
      body.classList.toggle("has-more", Boolean(elements.storyDetailsElement?.open) && hasMore);
    }

    function refreshReadingBox() {
      fitReadingBox();
      updateReadingMoreHint();
    }

    // Reset every internal scroll region when a slide changes so later slides
    // cannot inherit an old scroll offset and appear partially blank.
    function resetStoryScrollPositions() {
      [
        elements.storyContentElement,
        elements.storyBodyElement,
        elements.storyDetailsBodyElement,
        elements.storyReadingBoxElement,
        elements.storyMediaGalleryElement
      ].forEach((region) => {
        if (region) {
          region.scrollTop = 0;
          region.scrollLeft = 0;
        }
      });
    }

    function renderSlide({ syncMapState = false, pulseActiveMarker = true } = {}) {
      const event = getCurrentEvent();

      applyStoryMood(event);
      elements.storyCountElement.textContent =
        `Chapter ${toRomanNumeral(state.currentIndex + 1)} · ${state.currentIndex + 1} / ${STORY_EVENTS.length}`;
      elements.storyPhaseElement.textContent = `Phase: ${getPsychologyPhaseLabel(event)}`;
      elements.storyDayRangeElement.textContent = event.dayRange;
      elements.storyLocationElement.textContent = event.locationName;
      elements.storyAddressElement.textContent = event.address;
      elements.storyDescriptionElement.textContent = event.description;
      renderStoryNotes(event);
      updateTimeline(event);
      renderMedia(event);
      resetStoryScrollPositions();
      globalScope.requestAnimationFrame(refreshReadingBox);

      if (elements.pageElement.classList.contains("is-story-mode")) {
        saveProgress(state.currentIndex);

        if (questController) {
          questController.discover(state.currentIndex);
        }
      }

      resetStreetWalker();

      if (syncMapState) {
        syncMapStoryState({
          pulseActiveMarker
        });
      }

      updateNavigationState();
    }

    async function transitionSlide(nextIndex) {
      if (
        state.isBusy ||
        nextIndex < 0 ||
        nextIndex >= STORY_EVENTS.length ||
        nextIndex === state.currentIndex
      ) {
        return;
      }

      const previousEvent = getCurrentEvent();
      const nextEvent = STORY_EVENTS[nextIndex];
      const shouldShowChapterCard = state.entryMode === STORY_ENTRY_MODE.guided
        && previousEvent.psychologyPhase !== nextEvent.psychologyPhase;

      state.isBusy = true;
      updateNavigationState();
      elements.storyPanelElement.classList.add("is-changing");

      if (soundEffects) {
        soundEffects.pageTurn();
      }

      if (Number(nextEvent.soundLeadInMs) > 0) {
        audioController.primeStorySoundForEvent(nextEvent);
      }

      await wait(SLIDE_TRANSITION_MS / 2);

      state.currentIndex = nextIndex;

      if (shouldShowChapterCard) {
        await chapterCardController.show(nextEvent);
      }

      renderSlide({
        syncMapState: true,
        pulseActiveMarker: true
      });

      globalScope.requestAnimationFrame(() => {
        elements.storyPanelElement.classList.remove("is-changing");
      });

      await wait(SLIDE_TRANSITION_MS);

      state.isBusy = false;
      updateNavigationState();
    }

    function showVeil() {
      elements.storyVeilElement.hidden = false;

      globalScope.requestAnimationFrame(() => {
        elements.storyVeilElement.classList.add("is-visible");
      });
    }

    async function hideVeil() {
      elements.storyVeilElement.classList.remove("is-visible");
      await wait(motionSafeDuration(BLACKOUT_MS));
      elements.storyVeilElement.hidden = true;
    }

    function showStoryMode() {
      elements.storyModeElement.hidden = false;

      globalScope.requestAnimationFrame(() => {
        elements.storyModeElement.classList.add("is-visible");
      });
    }

    function hideStoryMode() {
      state.mediaRequestToken += 1;
      resetMediaElements();
      elements.storyPanelElement.classList.remove("is-changing");
      elements.storyModeElement.classList.remove("is-visible");
      elements.storyModeElement.hidden = true;
      delete elements.pageElement.dataset.storyMood;
    }

    async function enterStoryMode(startIndex = 0, entryMode = STORY_ENTRY_MODE.guided) {
      if (!STORY_EVENTS.length || state.isBusy) {
        return;
      }

      if (
        entryMode === STORY_ENTRY_MODE.guided &&
        startIndex === 0 &&
        state.hasCompletedSequence &&
        RESET_VISITED_ON_GUIDED_REPLAY
      ) {
        mapController.resetVisitedStoryMarkers();
        if (abstractMapController) {
          abstractMapController.resetVisited();
        }
      }

      state.isBusy = true;
      state.entryMode = entryMode;
      state.currentIndex = normalizeStoryIndex(startIndex);
      audioController.setAmbientMode("story");
      elements.storyPanelElement.classList.remove("is-changing");
      renderSlide({
        syncMapState: false,
        pulseActiveMarker: false
      });

      elements.launchButton.disabled = true;
      mapController.setInteractivity(false);
      elements.pageElement.classList.remove("is-map-active");
      elements.pageElement.classList.add("is-transitioning", "is-transitioning-to-story");

      showVeil();
      await wait(motionSafeDuration(BLACKOUT_MS));

      // While the screen is black, snap the geographic map to the active story
      // point so the story shell never has to reveal itself during a live map
      // animation from a previous Zoom Out action.
      syncMapStoryState({
        pulseActiveMarker: true,
        animateMapFocus: false
      });

      elements.pageElement.classList.remove("is-transitioning-to-story");
      elements.pageElement.classList.add("is-story-mode", "is-story-active");
      showStoryMode();

      // Re-render only after the visible story shell has completed a paint
      // cycle, so the text column cannot inherit a half-collapsed hidden-state
      // layout from the map handoff.
      await waitForStoryPaint();
      renderSlide({
        syncMapState: false,
        pulseActiveMarker: false
      });

      await wait(motionSafeDuration(STORY_REVEAL_DELAY_MS));
      await hideVeil();

      elements.pageElement.classList.remove("is-transitioning");
      state.isBusy = false;
      updateNavigationState();
    }

    function openStoryAtSlide(index, entryMode = STORY_ENTRY_MODE.exploratory) {
      return enterStoryMode(index, entryMode);
    }

    async function returnToMap() {
      if (state.isBusy) {
        return;
      }

      state.isBusy = true;
      updateNavigationState();

      elements.pageElement.classList.add("is-transitioning", "is-transitioning-to-map");
      showVeil();
      await wait(motionSafeDuration(BLACKOUT_MS));

      hideStoryMode();

      elements.pageElement.classList.remove("is-story-mode", "is-story-active", "is-transitioning-to-map");
      elements.pageElement.classList.add("is-map-active");
      state.hasCompletedSequence = true;
      updateLaunchLabel();
      mapController.clearActivePhaseMarker();
      mapController.clearStoryPath();
      if (abstractMapController) {
        abstractMapController.clearActive();
      }
      mapController.setInteractivity(
        !elements.pageElement.classList.contains("is-abstract-map-open")
        && !elements.pageElement.classList.contains("is-info-open")
      );
      audioController.setAmbientMode("map");
      elements.launchButton.disabled = false;

      await wait(motionSafeDuration(STORY_REVEAL_DELAY_MS));
      await hideVeil();

      if (typeof mapController.flushBuildingReveals === "function") {
        mapController.flushBuildingReveals();
      }

      elements.pageElement.classList.remove("is-transitioning");
      state.isBusy = false;
      updateNavigationState();
    }

    function handleNext() {
      if (state.currentIndex === STORY_EVENTS.length - 1) {
        saveProgress(0);
        returnToMap().then(() => {
          if (epilogueController) {
            epilogueController.open();
          }
        });
        return;
      }

      transitionSlide(state.currentIndex + 1);
    }

    function handleBack() {
      if (state.currentIndex === 0) {
        return;
      }

      transitionSlide(state.currentIndex - 1);
    }

    function attachEvents() {
      const hasRequiredUi = [
        elements.launchButton,
        elements.storyVeilElement,
        elements.storyModeElement,
        elements.storyPanelElement,
        elements.storyCountElement,
        elements.storyPhaseElement,
        elements.storyContentElement,
        elements.storyDayRangeElement,
        elements.storyMediaFrameElement,
        elements.storyMediaStageElement,
        elements.storyMediaImageElement,
        elements.storyMediaVideoElement,
        elements.storyMediaGalleryElement,
        elements.storyMediaFallbackElement,
        elements.storyLocationElement,
        elements.storyAddressElement,
        elements.storyDescriptionElement,
        elements.storyDetailsElement,
        elements.storyQuoteElement,
        elements.storyQuoteSourceElement,
        elements.storyAnalysisElement,
        elements.storySourceLinkElement,
        elements.storyTimelineRangeElement,
        elements.storyTimelineMarkerElement,
        elements.storyExitButton,
        elements.storyBackButton,
        elements.storyNextButton
      ].every(Boolean);

      if (!hasRequiredUi) {
        mapController.setInteractivity(true);
        return;
      }

      updateLaunchLabel();
      renderSlide({
        syncMapState: false,
        pulseActiveMarker: false
      });
      elements.storyModeElement.hidden = true;
      elements.storyVeilElement.hidden = true;
      audioController.setAmbientMode("map");

      elements.launchButton.addEventListener("click", () => {
        audioController.armFromInteraction();
        openStoryAtSlide(readSavedProgress(), STORY_ENTRY_MODE.guided);
      });
      if (elements.zoomOutButton) {
        elements.zoomOutButton.addEventListener("click", () => {
          audioController.armFromInteraction();
          mapController.zoomOutToAllLocations();
        });
      }
      if (elements.storyReadingBoxElement) {
        elements.storyReadingBoxElement.addEventListener("scroll", updateReadingMoreHint, { passive: true });
      }

      buildJumpBar();

      if (elements.storyDetailsElement) {
        elements.storyDetailsElement.addEventListener("toggle", () => {
          if (!elements.storyDetailsElement.hidden) {
            state.keepNotesOpen = elements.storyDetailsElement.open;
          }

          if (elements.storyDetailsElement.open && questController) {
            questController.collect(state.currentIndex);
          }
        });
      }

      // Story-mode sound button mirrors the Settings sound toggle.
      if (elements.storySoundButton && elements.ambientToggleButton) {
        const syncSoundButton = () => {
          const isOn = elements.ambientToggleButton.getAttribute("aria-pressed") !== "false";
          elements.storySoundButton.setAttribute("aria-pressed", String(isOn));
          elements.storySoundButton.classList.toggle("is-muted", !isOn);
          if (elements.storySoundIconElement) {
            elements.storySoundIconElement.textContent = isOn ? "\u{1F50A}" : "\u{1F507}";
          }
          if (elements.storySoundLabelElement) {
            elements.storySoundLabelElement.textContent = isOn ? "Sound On" : "Sound Off";
          }
        };

        elements.storySoundButton.addEventListener("click", () => {
          elements.ambientToggleButton.click();
          syncSoundButton();
        });

        new MutationObserver(syncSoundButton).observe(elements.ambientToggleButton, {
          attributes: true,
          attributeFilter: ["aria-pressed"]
        });
        syncSoundButton();
      }

      // Swipe left/right on the photo to flip between the two photos.
      if (elements.storyMediaFrameElement) {
        let touchStartX = null;
        let touchStartY = null;

        elements.storyMediaFrameElement.addEventListener("touchstart", (touchEvent) => {
          const touch = touchEvent.touches[0];
          touchStartX = touch.clientX;
          touchStartY = touch.clientY;
        }, { passive: true });

        elements.storyMediaFrameElement.addEventListener("touchend", (touchEvent) => {
          if (touchStartX === null) {
            return;
          }

          const touch = touchEvent.changedTouches[0];
          const deltaX = touch.clientX - touchStartX;
          const deltaY = touch.clientY - touchStartY;
          touchStartX = null;

          if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
            stepMedia(deltaX < 0 ? 1 : -1);
          }
        }, { passive: true });
      }

      // Keyboard: [ / PageUp = previous point, ] / PageDown = next point, Esc = exit.
      document.addEventListener("keydown", (keyEvent) => {
        if (!elements.storyModeElement || elements.storyModeElement.hidden || state.isBusy) {
          return;
        }

        const target = keyEvent.target;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
          return;
        }

        if (keyEvent.key === "]" || keyEvent.key === "PageDown") {
          keyEvent.preventDefault();
          handleNext();
        } else if (keyEvent.key === "[" || keyEvent.key === "PageUp") {
          keyEvent.preventDefault();
          handleBack();
        } else if (keyEvent.key === "Escape") {
          keyEvent.preventDefault();
          returnToMap();
        }
      });

      if (elements.storyDetailsElement) {
        elements.storyDetailsElement.addEventListener("toggle", () => {
          globalScope.requestAnimationFrame(refreshReadingBox);
        });
      }

      globalScope.addEventListener("resize", refreshReadingBox);

      elements.storyExitButton.addEventListener("click", returnToMap);
      elements.storyNextButton.addEventListener("click", handleNext);
      elements.storyBackButton.addEventListener("click", handleBack);

      if (elements.storyMediaPrevButton) {
        elements.storyMediaPrevButton.addEventListener("click", () => stepMedia(-1));
      }

      if (elements.storyMediaNextButton) {
        elements.storyMediaNextButton.addEventListener("click", () => stepMedia(1));
      }

      // Left / right arrow keys flip between the photos of the current point.
      document.addEventListener("keydown", (keyEvent) => {
        if (keyEvent.key !== "ArrowLeft" && keyEvent.key !== "ArrowRight") {
          return;
        }

        if (!elements.storyModeElement || elements.storyModeElement.hidden || state.isBusy) {
          return;
        }

        const target = keyEvent.target;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "VIDEO")) {
          return;
        }

        if (state.mediaItems.length > 1) {
          keyEvent.preventDefault();
          stepMedia(keyEvent.key === "ArrowLeft" ? -1 : 1);
        }
      });
    }

    attachEvents();

    return Object.freeze({
      openAtSlide: openStoryAtSlide
    });
  }

  function createThemeController(elements) {
    if (!elements.pageElement || !elements.themeButtons.length) {
      return Object.freeze({
        setTheme() {},
        getTheme() {
          return DEFAULT_THEME;
        }
      });
    }

    const state = {
      theme: DEFAULT_THEME
    };

    function render() {
      elements.pageElement.dataset.uiTheme = state.theme;
      elements.themeButtons.forEach((button) => {
        button.classList.toggle("is-active", button.dataset.themeOption === state.theme);
      });
    }

    function setTheme(themeName) {
      state.theme = themeName === "dark" ? "dark" : "light";
      render();
    }

    elements.themeButtons.forEach((button) => {
      button.addEventListener("click", () => {
        setTheme(button.dataset.themeOption || DEFAULT_THEME);
      });
    });

    render();

    return Object.freeze({
      setTheme,
      getTheme() {
        return state.theme;
      }
    });
  }

  function createTopTabController(elements, mapController, abstractMapController) {
    if (!elements.pageElement || !elements.topTabButtons.length) {
      return Object.freeze({
        showMap() {}
      });
    }

    const INFO_TAB_KEYS = new Set(["guide", "works", "developer", "settings"]);
    const state = {
      activeTab: "map"
    };

    function showInfoScreen(tabKey) {
      elements.infoScreenElements.forEach((screen) => {
        const shouldShow = screen.dataset.infoScreen === tabKey;
        screen.hidden = !shouldShow;
        screen.classList.toggle("is-visible", shouldShow);
      });
    }

    function hideInfoScreens() {
      elements.infoScreenElements.forEach((screen) => {
        screen.classList.remove("is-visible");
        screen.hidden = true;
      });
    }

    function syncMapAvailability() {
      const shouldEnableMap = state.activeTab === "map"
        && !elements.pageElement.classList.contains("is-story-mode")
        && !elements.pageElement.classList.contains("is-intro-active")
        && !elements.pageElement.classList.contains("is-intro-leaving");

      mapController.setInteractivity(shouldEnableMap);
    }

    function render() {
      elements.topTabButtons.forEach((button) => {
        button.classList.toggle("is-active", button.dataset.topTab === state.activeTab);
      });

      elements.pageElement.classList.toggle("is-abstract-map-open", state.activeTab === "abstract");
      elements.pageElement.classList.toggle("is-info-open", INFO_TAB_KEYS.has(state.activeTab));
      elements.pageElement.classList.toggle("is-panel-open", state.activeTab !== "map");

      if (state.activeTab === "abstract") {
        hideInfoScreens();
        abstractMapController.show();
      } else {
        abstractMapController.hide();

        if (INFO_TAB_KEYS.has(state.activeTab)) {
          showInfoScreen(state.activeTab);
        } else {
          hideInfoScreens();
        }
      }

      syncMapAvailability();
    }

    function setActiveTab(tabKey) {
      state.activeTab = tabKey || "map";
      render();
    }

    elements.topTabButtons.forEach((button) => {
      button.addEventListener("click", () => {
        setActiveTab(button.dataset.topTab || "map");
      });
    });

    render();

    return Object.freeze({
      showMap() {
        setActiveTab("map");
      }
    });
  }

  // The epilogue page (painting, closing quote, collected evidence) and the
  // downloadable journey card.
  function createEpilogueController(questController) {
    const element = document.querySelector("[data-epilogue]");
    const artElement = document.querySelector("[data-epilogue-art]");
    const satchelElement = document.querySelector("[data-epilogue-satchel]");
    const sealElement = document.querySelector("[data-epilogue-seal]");
    const closeButton = document.querySelector("[data-epilogue-close]");
    const downloadButton = document.querySelector("[data-epilogue-download]");

    if (!element) {
      return Object.freeze({ open() {} });
    }

    function render() {
      if (artElement && !artElement.childElementCount && globalScope.EpilogueScene) {
        artElement.innerHTML = globalScope.EpilogueScene.createEpilogueSvg();
      }

      const collected = questController.getCollected();
      sealElement.hidden = !questController.isComplete();
      satchelElement.replaceChildren(...STORY_EVENTS.map((storyEvent, index) => {
        const item = document.createElement("figure");
        const isCollected = collected.has(index);
        item.className = `epilogue__item${isCollected ? " is-collected" : ""}`;
        item.innerHTML = `${isCollected ? evidenceIconSvg(index) : '<span class="epilogue__item-missing" aria-hidden="true">?</span>'}<figcaption>${isCollected && storyEvent.evidence ? storyEvent.evidence.name : `Point ${index + 1}`}</figcaption>`;
        return item;
      }));
    }

    function handleKey(keyEvent) {
      if (keyEvent.key === "Escape") {
        close();
      }
    }

    function open() {
      render();
      element.hidden = false;
      globalScope.requestAnimationFrame(() => element.classList.add("is-visible"));
      document.addEventListener("keydown", handleKey);
      closeButton.focus({ preventScroll: true });
      if (soundEffects) {
        soundEffects.chime();
      }
    }

    function close() {
      element.classList.remove("is-visible");
      document.removeEventListener("keydown", handleKey);
      globalScope.setTimeout(() => {
        element.hidden = true;
      }, 400);
    }

    function loadSvgImage(svgMarkup, width, height) {
      return new Promise((resolve, reject) => {
        let markup = svgMarkup.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" `);
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
      });
    }

    async function downloadJourneyCard() {
      const width = 1200;
      const height = 675;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      const discovered = questController.getDiscovered();
      const collected = questController.getCollected();
      const phases = new Set(Array.from(discovered).map((index) => STORY_EVENTS[index].psychologyPhase));

      try {
        await Promise.all([
          document.fonts.load('52px "IM Fell English SC"'),
          document.fonts.load('24px "IM Fell English"')
        ]);
      } catch (error) {
        // Fall back to whatever serif font is available.
      }

      // Parchment with an inked double frame
      context.fillStyle = "#fbf6e8";
      context.fillRect(0, 0, width, height);
      context.strokeStyle = "#2a1c12";
      context.lineWidth = 8;
      context.strokeRect(20, 20, width - 40, height - 40);
      context.lineWidth = 2;
      context.strokeRect(36, 36, width - 72, height - 72);

      try {
        const art = await loadSvgImage(globalScope.EpilogueScene.createEpilogueSvg(), 900, 560);
        context.save();
        context.beginPath();
        context.roundRect(660, 70, 480, 300, 16);
        context.clip();
        context.drawImage(art, 660, 70, 480, 300);
        context.restore();
        context.lineWidth = 4;
        context.beginPath();
        context.roundRect(660, 70, 480, 300, 16);
        context.stroke();
      } catch (error) {
        // The card still works without the painting.
      }

      context.fillStyle = "#8a1c1c";
      context.font = 'italic 26px "IM Fell English", Georgia, serif';
      context.fillText("Преступление и наказание", 70, 100);
      context.fillStyle = "#2a1c12";
      context.font = '52px "IM Fell English SC", Georgia, serif';
      context.fillText("I walked through the", 70, 170);
      context.fillText("mind of Raskolnikov", 70, 228);
      context.fillStyle = "#6b5640";
      context.font = '24px "IM Fell English", Georgia, serif';
      context.fillText("A literary quest through St. Petersburg, 1866", 70, 272);

      const gemColors = {
        isolation: ["#fff3b0", "#a68a1f"],
        conflict: ["#ffd3a5", "#b8691f"],
        rupture: ["#ffb3b3", "#b33a3a"],
        separation: ["#bfdfff", "#3f78b3"],
        confession: ["#ffffff", "#6b6b6b"]
      };
      Object.entries(gemColors).forEach(([phase, [fill, outline]], index) => {
        const x = 90 + index * 56;
        context.beginPath();
        context.arc(x, 320, 18, 0, Math.PI * 2);
        context.fillStyle = phases.has(phase) ? fill : "rgba(255,255,255,0.4)";
        context.fill();
        context.lineWidth = 3;
        context.strokeStyle = outline;
        context.stroke();
      });

      context.fillStyle = "#2a1c12";
      context.font = '28px "IM Fell English", Georgia, serif';
      context.fillText(`${discovered.size} of ${STORY_EVENTS.length} points discovered`, 70, 395);
      context.fillText(`${collected.size} of ${STORY_EVENTS.length} pieces of evidence`, 70, 435);

      const icons = await Promise.all(STORY_EVENTS.map((storyEvent, index) => (
        collected.has(index) ? loadSvgImage(evidenceIconSvg(index), 64, 64).catch(() => null) : Promise.resolve(null)
      )));
      icons.forEach((icon, index) => {
        const x = 70 + index * 82;
        const y = 480;
        context.lineWidth = 3;
        context.strokeStyle = "#2a1c12";
        context.fillStyle = icon ? "#fffdf6" : "rgba(92,64,38,0.08)";
        context.beginPath();
        context.roundRect(x, y, 70, 70, 12);
        context.fill();
        context.stroke();
        if (icon) {
          context.drawImage(icon, x + 7, y + 7, 56, 56);
        } else {
          context.fillStyle = "#6b5640";
          context.font = '34px "IM Fell English", Georgia, serif';
          context.fillText("?", x + 27, y + 47);
        }
      });

      context.fillStyle = "#6b5640";
      context.font = 'italic 22px "IM Fell English", Georgia, serif';
      context.fillText("“They were renewed by love.”", 70, 610);

      canvas.toBlob((blob) => {
        if (!blob) {
          return;
        }

        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "raskolnikov-journey-card.png";
        document.body.append(link);
        link.click();
        link.remove();
        globalScope.setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      }, "image/png");
    }

    closeButton.addEventListener("click", close);
    downloadButton.addEventListener("click", () => {
      downloadJourneyCard().catch(() => {
        downloadButton.textContent = "Card unavailable in this browser";
      });
    });
    questController.onEpilogueRequest(open);

    return Object.freeze({ open, close });
  }

  // Cartoon wind: every so often a few swirls drift across the screen.
  function createWindController() {
    const layer = document.querySelector("[data-wind-layer]");

    if (PREFERS_REDUCED_MOTION) {
      // Also freeze the drifting water pattern on the map.
      document.querySelectorAll(".cartoon-map-water-motion").forEach((animation) => animation.remove());
    }

    if (!layer || PREFERS_REDUCED_MOTION) {
      return;
    }

    const swirlSvg = `<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M2 24 C 30 24, 40 6, 58 10 C 74 14, 70 32, 56 30 C 46 28, 50 16, 62 18 M62 18 C 80 22, 96 26, 118 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;

    function gust() {
      const count = 2 + Math.floor(Math.random() * 2);

      for (let index = 0; index < count; index += 1) {
        const swirl = document.createElement("span");
        swirl.className = "wind-swirl";
        swirl.innerHTML = swirlSvg;
        swirl.style.top = `${12 + Math.random() * 70}%`;
        swirl.style.animationDelay = `${index * 0.9}s`;
        swirl.style.setProperty("--swirl-scale", String(0.7 + Math.random() * 0.6));
        swirl.addEventListener("animationend", () => swirl.remove());
        layer.append(swirl);
      }

      // Next gust in roughly 18 to 35 seconds.
      globalScope.setTimeout(gust, 18000 + Math.random() * 17000);
    }

    globalScope.setTimeout(gust, 5000);
  }

  // One-time "How to explore" card shown the first time someone reaches the map.
  function showWelcomeTip() {
    const tipElement = document.querySelector("[data-welcome-tip]");
    const closeButton = document.querySelector("[data-welcome-tip-close]");
    const storageKey = "geography-of-guilt.welcome-tip-seen.v1";

    if (!tipElement || !closeButton) {
      return;
    }

    try {
      if (globalScope.localStorage.getItem(storageKey)) {
        return;
      }
    } catch (error) {
      // Without storage the tip simply shows each visit.
    }

    function closeTip() {
      tipElement.classList.remove("is-visible");
      globalScope.setTimeout(() => {
        tipElement.hidden = true;
      }, 250);
      try {
        globalScope.localStorage.setItem(storageKey, "1");
      } catch (error) {
        // Ignore storage errors.
      }
      document.removeEventListener("keydown", handleKey);
    }

    function handleKey(keyEvent) {
      if (keyEvent.key === "Escape") {
        closeTip();
      }
    }

    tipElement.hidden = false;
    globalScope.requestAnimationFrame(() => tipElement.classList.add("is-visible"));
    closeButton.addEventListener("click", closeTip, { once: true });
    document.addEventListener("keydown", handleKey);

    // Starting the story also dismisses the tip.
    const launchButton = document.querySelector("[data-story-launch]");
    if (launchButton) {
      launchButton.addEventListener("click", () => {
        if (!tipElement.hidden) {
          closeTip();
        }
      }, { once: true });
    }
  }

  function createIntroController(elements, mapController, audioController) {
    if (!elements.introElement || !elements.pageElement) {
      if (elements.launchButton) {
        elements.launchButton.disabled = false;
      }

      if (elements.pageElement) {
        elements.pageElement.classList.add("is-map-active");
      }
      mapController.setInteractivity(true);
      audioController.setAmbientMode("map");
      return;
    }

    let hasStarted = false;
    let hasCompleted = false;
    let fallbackTimerId = null;

    if (elements.launchButton) {
      elements.launchButton.disabled = true;
    }

    function completeIntro() {
      if (hasCompleted) {
        return;
      }

      hasCompleted = true;

      if (fallbackTimerId) {
        globalScope.clearTimeout(fallbackTimerId);
      }

      elements.pageElement.classList.remove("is-intro-active", "is-intro-leaving");
      elements.pageElement.classList.remove("is-transitioning");
      elements.pageElement.classList.add("is-map-active");
      elements.introElement.hidden = true;

      if (elements.launchButton) {
        elements.launchButton.disabled = false;
      }

      mapController.setInteractivity(true);
      audioController.setAmbientMode("map");
      showWelcomeTip();
    }

    function beginIntroDismissal() {
      if (hasStarted) {
        return;
      }

      audioController.armFromInteraction();
      hasStarted = true;
      elements.pageElement.classList.add("is-transitioning");
      elements.pageElement.classList.add("is-intro-leaving");
      fallbackTimerId = globalScope.setTimeout(completeIntro, INTRO_TRANSITION_MS + 120);
    }

    function handleTransitionEnd(event) {
      if (
        event.target === elements.introElement &&
        event.propertyName === "opacity" &&
        hasStarted
      ) {
        completeIntro();
      }
    }

    // Game-style progress on the title screen: light up the phase gems the
    // reader has reached and show how many points they have read.
    (function renderIntroProgress() {
      const gemElements = Array.from(document.querySelectorAll("[data-gem-phase]"));
      const progressElement = document.querySelector("[data-intro-progress]");
      let savedIndex = 0;

      try {
        const value = Number(globalScope.localStorage.getItem(STORY_PROGRESS_KEY));
        savedIndex = Number.isInteger(value) && value > 0 && value < STORY_EVENTS.length ? value : 0;
      } catch (error) {
        savedIndex = 0;
      }

      const discovered = readDiscoveredSlides();

      if (savedIndex > 0) {
        discovered.add(savedIndex);
      }

      const reachedPhases = new Set(
        Array.from(discovered).map((index) => STORY_EVENTS[index].psychologyPhase)
      );

      gemElements.forEach((gem) => {
        gem.classList.toggle("is-lit", reachedPhases.has(gem.dataset.gemPhase));
      });

      if (progressElement) {
        progressElement.textContent = discovered.size > 0
          ? `${discovered.size} of ${STORY_EVENTS.length} points discovered · ${reachedPhases.size} of 5 phases unlocked`
          : "Journey not yet begun";
      }
    })();

    function handleIntroKey(keyEvent) {
      if (keyEvent.key === "Enter" || keyEvent.key === " ") {
        keyEvent.preventDefault();
        document.removeEventListener("keydown", handleIntroKey);
        beginIntroDismissal();
      }
    }

    document.addEventListener("keydown", handleIntroKey);
    elements.introElement.addEventListener("click", () => {
      document.removeEventListener("keydown", handleIntroKey);
      beginIntroDismissal();
    });
    elements.introElement.addEventListener("transitionend", handleTransitionEnd);
  }

  function createInfoDrawerController(elements) {
    const requiredElements = [
      elements.pageElement,
      elements.infoToggleButton,
      elements.infoDrawerElement,
      elements.infoBackdropElement,
      elements.infoCloseButton
    ];

    if (
      !requiredElements.every(Boolean) ||
      !elements.infoScreenElements.length ||
      !elements.infoBackButtons.length ||
      !elements.infoScreenCloseButtons.length
    ) {
      return;
    }

    const state = {
      isDrawerOpen: false,
      isScreenOpen: false,
      activeScreenKey: null
    };

    function syncInfoStateClass() {
      elements.pageElement.classList.toggle(
        "is-info-open",
        state.isDrawerOpen || state.isScreenOpen
      );
    }

    function renderScreens() {
      elements.infoScreenElements.forEach((screen) => {
        screen.hidden = screen.dataset.infoScreen !== state.activeScreenKey;
      });
    }

    function getScreenByKey(screenKey) {
      return elements.infoScreenElements.find((screen) => screen.dataset.infoScreen === screenKey) || null;
    }

    function openDrawer() {
      state.isDrawerOpen = true;
      elements.infoDrawerElement.hidden = false;
      elements.infoBackdropElement.hidden = false;
      elements.infoToggleButton.setAttribute("aria-expanded", "true");
      elements.pageElement.classList.add("is-info-drawer-open");
      syncInfoStateClass();

      globalScope.requestAnimationFrame(() => {
        elements.infoDrawerElement.classList.add("is-visible");
        elements.infoBackdropElement.classList.add("is-visible");
      });
    }

    function closeDrawer() {
      state.isDrawerOpen = false;
      elements.infoToggleButton.setAttribute("aria-expanded", "false");
      elements.infoDrawerElement.classList.remove("is-visible");
      elements.pageElement.classList.remove("is-info-drawer-open");
      syncInfoStateClass();

      globalScope.setTimeout(() => {
        if (state.isDrawerOpen) {
          return;
        }

        elements.infoDrawerElement.hidden = true;
        if (!state.isScreenOpen) {
          elements.infoBackdropElement.classList.remove("is-visible");
          elements.infoBackdropElement.hidden = true;
        }
      }, 260);
    }

    function toggleDrawer() {
      if (state.isDrawerOpen) {
        closeDrawer();
        return;
      }

      openDrawer();
    }

    function openScreen(tabKey) {
      if (!getScreenByKey(tabKey)) {
        return;
      }

      state.activeScreenKey = tabKey;
      renderScreens();
      state.isScreenOpen = true;
      closeDrawer();
      elements.infoBackdropElement.hidden = false;
      elements.pageElement.classList.add("is-info-screen-open");
      syncInfoStateClass();

      globalScope.requestAnimationFrame(() => {
        const activeScreen = getScreenByKey(tabKey);
        if (activeScreen) {
          activeScreen.classList.add("is-visible");
        }
        elements.infoBackdropElement.classList.add("is-visible");
      });
    }

    function closeScreen() {
      state.isScreenOpen = false;
      state.activeScreenKey = null;
      elements.pageElement.classList.remove("is-info-screen-open");
      syncInfoStateClass();
      elements.infoScreenElements.forEach((screen) => {
        screen.classList.remove("is-visible");
      });

      globalScope.setTimeout(() => {
        if (state.isScreenOpen) {
          return;
        }

        renderScreens();
        if (!state.isDrawerOpen) {
          elements.infoBackdropElement.classList.remove("is-visible");
          elements.infoBackdropElement.hidden = true;
        }
      }, 260);
    }

    function returnToMenu() {
      closeScreen();
      globalScope.setTimeout(() => {
        if (!state.isScreenOpen) {
          openDrawer();
        }
      }, 260);
    }

    renderScreens();

    elements.infoToggleButton.addEventListener("click", toggleDrawer);
    elements.infoCloseButton.addEventListener("click", closeDrawer);
    elements.infoBackButtons.forEach((button) => {
      button.addEventListener("click", returnToMenu);
    });
    elements.infoScreenCloseButtons.forEach((button) => {
      button.addEventListener("click", closeScreen);
    });
    elements.infoBackdropElement.addEventListener("click", () => {
      if (state.isScreenOpen) {
        closeScreen();
        return;
      }

      closeDrawer();
    });
    elements.infoTabButtons.forEach((button) => {
      button.addEventListener("click", () => {
        openScreen(button.dataset.infoTab || "guide");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") {
        return;
      }

      if (state.isScreenOpen) {
        closeScreen();
        return;
      }

      if (state.isDrawerOpen) {
        closeDrawer();
      }
    });
  }

  function bootMap() {
    const elements = createElements();
    const mapController = new SceneMapController(elements);
    const shouldLockMapAtStart = Boolean(elements.introElement);

    mapController.initialize({
      locations: MAP_LOCATIONS,
      storyEvents: STORY_EVENTS,
      interactive: !shouldLockMapAtStart
    });

    const ambientAudioController = createAmbientAudioController(elements);
    const chapterCardController = createChapterCardController(elements);
    const abstractMapController = createAbstractMapController(elements);
    soundEffects = createSoundEffects(elements);
    const questController = createQuestController({
      onDiscover(index) {
        if (typeof mapController.setBuildingDiscovered === "function") {
          mapController.setBuildingDiscovered(index + 1, { animate: true });
        }
      }
    });
    const epilogueController = createEpilogueController(questController);
    createWindController();

    if (typeof mapController.applyDiscoveredBuildings === "function") {
      mapController.applyDiscoveredBuildings(
        Array.from(questController.getDiscovered()).map((index) => index + 1)
      );
    }

    globalScope.addEventListener("whale:surface", () => {
      if (!elements.pageElement.classList.contains("is-story-mode")
        && !elements.pageElement.classList.contains("is-intro-active")) {
        soundEffects.splash();
      }
    });
    createThemeController(elements);
    const topTabController = createTopTabController(elements, mapController, abstractMapController);
    const storyController = createStoryController(
      elements,
      mapController,
      ambientAudioController,
      chapterCardController,
      {
        abstractMapController,
        questController,
        epilogueController
      }
    );

    // Stand the traveler beside the reader's current point (or point 1).
    (function placeInitialTraveler() {
      let savedIndex = 0;

      try {
        const value = Number(globalScope.localStorage.getItem(STORY_PROGRESS_KEY));
        savedIndex = Number.isInteger(value) && value > 0 && value < STORY_EVENTS.length ? value : 0;
      } catch (error) {
        savedIndex = 0;
      }

      mapController.placeTraveler(savedIndex + 1, { walk: false });
    })();
    abstractMapController.setStoryOpenHandler((startIndex) => {
      ambientAudioController.armFromInteraction();
      topTabController.showMap();
      storyController.openAtSlide(startIndex, STORY_ENTRY_MODE.exploratory);
    });
    mapController.setLocationSelectHandler((location) => {
      if (!Number.isInteger(location.slideIndex)) {
        return;
      }

      ambientAudioController.armFromInteraction();
      storyController.openAtSlide(location.slideIndex - 1, STORY_ENTRY_MODE.exploratory);
    });
    createIntroController(elements, mapController, ambientAudioController);
  }

  bootMap();
})(window);
