# Keydrill

A typing trainer. It shows words per minute and accuracy while you type, remembers which keys you miss, and builds a drill from your weakest ones.

![Keydrill](docs/screenshots/typing.png)

## How it works
`src/typing.js` is a small state machine. Each key press returns a new session. Wrong keys still advance the cursor so mistakes stay visible, and Backspace removes a character but keeps the recorded mistake. Words per minute counts correct characters at five per word. Text comes from a seeded generator, so a seed gives the same text every time.

## Tests
Repeatable text, finishing a session, the five characters per word rule, accuracy and per-character errors, Backspace, ignored keys, frozen finished sessions, weak key ordering and drill word selection.

## Run
```
npm test
npm start   # http://localhost:8806
```
