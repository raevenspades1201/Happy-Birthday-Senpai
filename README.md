# Little Birthday Scrapbook

A responsive, single-page birthday website made with plain HTML, CSS, and JavaScript.

## Run it
1. Unzip the folder.
2. Open `index.html` in a browser.
3. For microphone candle-blowing, run it from `localhost` or publish it over HTTPS. Browsers require a secure context for microphone access.
4. Upload photos from the Memories section and paste Spotify links in the Soundtrack section.

## Personalize it
- Edit the birthday date in the date field on the page.
- Edit `LETTER_TEXT` near the top of `script.js`.
- Change headings and text in `index.html`.
- Adjust colors and typography in `style.css`.

## Features
- Candle extinguishing by button, with optional microphone blow detection.
- Photo carousel populated by selecting local images.
- Scratch-to-reveal image canvas populated by selecting a secret image.
- Approximate lunar phase for the selected birthday.
- Automatic age calculation.
- Spotify embeds from track, album, playlist, or episode links.
- Openable letter modal.

## Notes
- Photos selected from your device are not uploaded to a server; they remain in the current browser session.
- Spotify embeds require an internet connection and may require Spotify availability or login depending on the track.
- The moon phase is an approximation, not an astronomical ephemeris.
- This starter has no database. Anyone with the hosted link can view the site, but visitor-added songs and locally selected photos are not shared between visitors. To make visitor submissions shared across devices, add a backend/database (for example Firebase or Supabase).
