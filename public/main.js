// Team portraits: if a photo is missing, remove it so the initials behind it show.
(function () {
  'use strict';

  Array.prototype.forEach.call(document.querySelectorAll('.portrait img'), function (img) {
    function drop() { img.remove(); }
    if (img.complete && img.naturalWidth === 0) drop();
    else img.addEventListener('error', drop);
  });
})();

// Chord pad: pick three white keys, hear them, and see which triad they make.
(function () {
  'use strict';

  var NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  var FREQS = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];
  // Quality of the triad built on each white key (root, +2, +4 scale steps).
  var QUALITY = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];

  var keys = Array.prototype.slice.call(document.querySelectorAll('.key'));
  var readout = document.getElementById('chord');
  var playBtn = document.getElementById('play');
  if (!keys.length || !readout || !playBtn) return;

  var picked = []; // note indices, oldest first
  var ctx = null;

  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, when, length, level) {
    var ac = audio();
    if (!ac) return;
    var t = ac.currentTime + when;
    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    gain.connect(ac.destination);

    // A triangle with a quiet octave above it reads as a soft keyboard.
    [[1, 'triangle', 1], [2, 'sine', 0.25]].forEach(function (p) {
      var osc = ac.createOscillator();
      var g = ac.createGain();
      osc.type = p[1];
      osc.frequency.value = freq * p[0];
      g.gain.value = p[2];
      osc.connect(g).connect(gain);
      osc.start(t);
      osc.stop(t + length + 0.05);
    });
  }

  // Returns the root index if the three notes stack in thirds, otherwise -1.
  function triadRoot(notes) {
    for (var i = 0; i < notes.length; i++) {
      var r = notes[i];
      if (notes.indexOf((r + 2) % 7) !== -1 && notes.indexOf((r + 4) % 7) !== -1) return r;
    }
    return -1;
  }

  // Frequencies in playing order. A found triad is voiced upward from its root.
  function voicing() {
    var root = picked.length === 3 ? triadRoot(picked) : -1;
    if (root === -1) {
      return picked.slice().sort(function (a, b) { return a - b; })
        .map(function (n) { return FREQS[n]; });
    }
    return [0, 2, 4].map(function (step) {
      var n = root + step;
      return n > 6 ? FREQS[n - 7] * 2 : FREQS[n];
    });
  }

  function playChord() {
    voicing().forEach(function (f, i) { tone(f, i * 0.05, 1.6, 0.16); });
  }

  function render() {
    keys.forEach(function (k) {
      var on = picked.indexOf(Number(k.dataset.note)) !== -1;
      k.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    playBtn.disabled = picked.length === 0;

    var root = picked.length === 3 ? triadRoot(picked) : -1;
    readout.classList.toggle('found', root !== -1);
    if (root !== -1) {
      readout.textContent = NAMES[root] + ' ' + QUALITY[root];
    } else if (picked.length === 3) {
      readout.textContent = 'Not a triad. Try every other note.';
    } else if (picked.length === 0) {
      readout.textContent = 'Pick three notes';
    } else {
      readout.textContent = picked.length === 1 ? 'Two more' : 'One more';
    }
    return root;
  }

  keys.forEach(function (k) {
    k.addEventListener('click', function () {
      var n = Number(k.dataset.note);
      var at = picked.indexOf(n);
      if (at !== -1) {
        picked.splice(at, 1);
        render();
        return;
      }
      picked.push(n);
      if (picked.length > 3) picked.shift();
      var root = render();
      if (root !== -1) {
        playChord();
      } else {
        tone(FREQS[n], 0, 1.1, 0.2);
      }
    });
  });

  playBtn.addEventListener('click', playChord);
})();
