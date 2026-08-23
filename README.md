# SoundStack 🎶

SoundStack is a web-based music cataloging and ranking application designed for music enthusiasts to create custom lists, discover new tracks, and preview songs with an interactive virtual turntable interface.

## Features

* **Multi-Category Catalog Search:** Dynamically switch between **Songs**, **Albums**, and **Artists** to filter your search intent.
* **Curated Local Database:** Instant access to pre-loaded underground and classic records, art pop masterpieces, and legendary artists when searching under **Albums** or **Artists**.
* **Live iTunes API Integration:** Real-time global song searching that fetches live album artwork and 30-second audio previews directly from the iTunes catalog when searching under **Songs**.
* **Interactive Turntable Player:** Load any song with an audio preview onto the turntable, watch the vinyl spin, and play/pause previews seamlessly.
* **Persistent Storage:** Save your custom ranked lists directly to your browser's `localStorage` so they stay intact across sessions.

---

## How It Works

1. **Select a Category:** Use the **Category** dropdown menu to choose what you want to build a list for:
   * **Albums / Artists:** Queries your curated local library instantly. 
   * **Songs:** Queries the live global iTunes API.
2. **Search the Catalog:** Type a keyword into the search bar and click **Search** (or hit `Enter`). 
   * *For Songs:* Type terms like **"Blue"** or **"Black"** to pull a dynamic selection of tracks from the live global library.
   * *For Albums & Artists:* Type names or titles matching the local catalog reference list below.
3. **Build Your List:** Click the **Add** button on any result to append it to your active list in order of preference.
4. **Spin Previews:** For songs with preview links, click **"Spin Preview"** to place the track on the virtual turntable and listen to the audio snippet.
5. **Save to Storage:** Give your custom list a title and click **"Save List"** to store it locally. Your saved lists will populate at the bottom of the dashboard.

---

## Curated Local Library Reference

Because the **Albums** and **Artists** search categories look at your built-in local database, here are the exact entries you can search for:

### 🎤 Featured Artists
* Billie Eilish
* Beyonce
* Joni Mitchell
* Gorillaz
* SPELLLING
* Lingua Ignota
* Johnny Cash
* By Storm
* Nirvana
* David Bowie
* Prince

### 💿 Featured Albums
* *My Ghosts Go Ghost* (By Storm)
* *The Mountain* (Gorillaz)
* *The Turning Wheel* (SPELLLING)
* *SINNER GET READY* (Lingua Ignota)
* *Blue* (Joni Mitchell)
* *Lemonade* (Beyonce)
* *When We All Fall Asleep, Where Do We Go?* (Billie Eilish)
* *At Folsom Prison* (Johnny Cash)

---

## Tech Stack

* **HTML5 / Semantic Markup**
* **Tailwind CSS** (via CDN) for modern, responsive dark-mode styling
* **Vanilla JavaScript (ES6+)** for DOM manipulation, state management, and asynchronous API fetching (`fetch`)
* **HTML5 Audio API** for the turntable audio player component