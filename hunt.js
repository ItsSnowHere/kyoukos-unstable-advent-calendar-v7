// Day 4 is enabled only after the calendar API successfully opens its door.
(() => {
  let step = -1;
  let marker = null;
  let finished = false;
  const notes = [
    ["ily!", "Find a little note beside your snow-spotted cheetah.", '.companion-bottom', 'Read the note beside your cheetah'],
    ["Mwhaaa~", "Chornobyl Dog is guarding the next little note by his house.", '.doghouse-scene', 'Read Chornobyl Dog’s note'],
    ["You're pretty!", "Open the Loot vault. A little note is waiting with your keepsakes.", '#vault-dialog', 'Read the note in the loot vault'],
    ["Give me a hug!", "Your final note waits beneath the Christmas countdown calendar.", '.legend', 'Read the final calendar note']
  ];
  const dialog = document.createElement('dialog');
  dialog.id = 'hunt-dialog';
  dialog.setAttribute('aria-label', 'A little treasure hunt');
  document.body.append(dialog);
  function clearMarker() { marker?.remove(); marker = null; }
  function reset() { clearMarker(); step = -1; finished = false; }
  function button(text, action) {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'primary'; b.textContent = text; b.onclick = action; return b;
  }
  function placeMarker() {
    clearMarker();
    const [, , selector, label] = notes[step];
    marker = button('✉ ' + label, () => {
      clearMarker(); document.getElementById('vault-dialog').close();
      step++; showNote();
    });
    marker.classList.add('hunt-target');
    document.querySelector(selector).append(marker);
  }
  function showNote() {
    dialog.replaceChildren();
    finished = step === notes.length;
    const note = document.createElement('div'); note.className = 'hunt-note';
    if (finished) {
      const p = document.createElement('p');
      p.textContent = 'text me: chornobyldog67mwhaSigmaRizz';
      p.className = 'hunt-final'; note.append(p);
      dialog.append(note, button('Play again', () => {
        // Keep the modal open so its close event cannot reset the new run.
        reset(); step = 0; showNote();
      }), button('Close treasure hunt', () => dialog.close()));
    } else {
      const [message, hint] = notes[step];
      const p = document.createElement('p'); p.textContent = message;
      const h = document.createElement('p'); h.textContent = hint;
      note.append(p, h);
      dialog.append(note, button('Go find the note', () => dialog.close()));
      placeMarker();
    }
    if (!dialog.open) dialog.showModal();
    else dialog.querySelector('button').focus();
  }
  dialog.addEventListener('close', () => {
    if (finished) { reset(); document.querySelector('#doors button:nth-child(4)')?.focus(); }
    // Closing a clue leaves its target available; reopening Day 4 resumes it.
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  window.renderHuntEntry = content => {
    const body = document.getElementById('dialog-body');
    if (content.pending && !content.code && !content.url) {
      body.replaceChildren(); document.getElementById('dialog-title').textContent = 'A little treasure hunt ♡';
    }
    const p = document.createElement('p'); p.textContent = 'Four little clues, hidden around our universe. Find them all for your final note. ♡';
    body.append(p, button(step < 0 ? 'Start treasure hunt' : 'Continue treasure hunt', () => {
      document.getElementById('day-dialog').close();
      if (step < 0) step = 0;
      showNote();
    }));
  };
})();
