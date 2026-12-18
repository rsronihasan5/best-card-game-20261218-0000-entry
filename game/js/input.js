// Keyboard: 1-9 pick a card, Q/W/E play it to a lane, Enter ends the turn.
export function bindKeys(handler) {
  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') handler('pick', Number(key) - 1);
    else if (key === 'q') handler('lane', 0);
    else if (key === 'w') handler('lane', 1);
    else if (key === 'e') handler('lane', 2);
    else if (key === 'enter' || key === ' ') { event.preventDefault(); handler('end-turn'); }
    else if (key === 'u') handler('undo');
    else if (key === 'h') handler('hint');
    else if (key === 'escape') handler('deselect');
  });
}
