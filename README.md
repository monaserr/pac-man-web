# Pac-Man — Web Edition

Fully playable Pac-Man in the browser: canvas maze, pellets and power pellets,
four ghosts with distinct targeting AI (direct chase, ambush, flank, shy),
frightened mode, cherry bonus, score / high score, lives and levels with rising
ghost speed. Controls: arrow keys or WASD, P/Esc pause, swipe and on-screen
D-pad on touch devices, optional sound effects.

Origin: a Computer Graphics course team project at Benha University, first built
in C++/OpenGL (Nasser — intro & interface, Amina — maze & lines, Alaa — Pac-Man
& controls, Michael — ghosts & fright mode). This is the web rebuild of that
game. No external images — everything is drawn on canvas.

Built by Mohamed Nasser (GitHub: monaserr).

## Stack
React 18 + Vite 5 + Tailwind CSS 3, HTML canvas game loop.

## Run
```bash
npm install
npm run dev
```

## Build
```bash
npm run build   # output in dist/, base './'
```
