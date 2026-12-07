# VERDICTA — The Court of Ideas

**Don't just have an opinion. Defend it.**

[Open the courtroom](https://verdicta-courtofideas.netlify.app/) · [Try a voice debate](https://verdicta-courtofideas.netlify.app/?mode=voice#court) · [Read a completed hearing](https://verdicta-courtofideas.netlify.app/?hearing=school-start-times#transcript)

Preparing for an interview or group discussion? Rehearsing an opening statement is easy. The harder part is answering an objection you didn't expect. VERDICTA turns a question into a courtroom exercise where you can practise that moment, hear the other side and review what made an argument persuasive.

A general-purpose chatbot can role-play a debate. VERDICTA provides the structure up front. It assigns roles, manages speaking turns, keeps a transcript and lets you compare your own vote with a judge's ruling. Gemini plays the AI roles. The judge evaluates the arguments presented and can call a tie. **A ruling does not establish whether a claim is true.**

## Try it in two minutes

1. Open [voice practice](https://verdicta-courtofideas.netlify.app/?mode=voice#court). Enter **Should schools start an hour later for teenagers?**
2. Choose English, Hindi or Hinglish, select **Start voice debate** and allow microphone access. Say why you support or oppose the proposal. After about two seconds without a transcription update, the app sends your turn. Click the draft to edit it or type instead.
3. Answer the opposing lawyer. The judge may ask either side to support a claim. Cast a private jury vote before hearing the ruling.
4. After an exchange, say **“Finish debate”** on its own or use the button. Compare the ruling with your vote, replay an argument and download the case dossier before refreshing.

### What a turn sounds like

*Illustrative Hinglish exchange. Live responses vary.*

> **You:** School ek ghanta late start ho toh teenagers ko zyada sleep mil sakti hai.
>
> **Opposing lawyer:** Agar parents ko 8 baje office pahunchna hai, toh bachchon ko school kaun chhodega?
>
> **Judge:** Aap kaise check karenge ki students ko sach mein extra sleep mili?
>
> **You:** Ek month ka pilot karte hain. Pehle aur baad ke sleep diaries compare karenge. Early drop-off ka option bhi rakhenge.

The speaker has now answered a practical objection and proposed a way to test the claim. On replay, ask yourself what evidence would change your mind.

## Choose a debate mode

| Mode | What happens | Availability |
|---|---|---|
| AI vs AI | Two advocates present openings and rebuttals. A fictional witness adds a perspective, then the judge explains the ruling. | Netlify and local. A labelled scripted demo is available without Gemini. |
| Human vs AI | Write an opening and rebuttal, or practise a spoken exchange with contextual replies until you request a verdict. | Netlify and local. Live voice debate requires Gemini. |
| Human vs Human | Invite a friend to a room, submit opposing arguments and request moderation. | Node server with shared storage. Rooms are disabled on the current Netlify site. |

The **gallery** offers questions to try. Publishing new questions requires shared storage. The public Netlify site supports browsing the sample collection.

## Features and benefits

| Feature | How it helps |
|---|---|
| 🎭 Animated courtroom | Character spotlights, movement and captions help you follow who is speaking. |
| 🎙️ Voice debate | Practise answering aloud. The microphone stops during replies and resumes on your turn in hands-free mode. |
| ⚖️ Judge intervention | Practise backing up a claim when the judge asks you or the opposing lawyer for evidence. |
| 🚨 Objection! | Open the latest advocate's argument in the reasoning lens for closer inspection. |
| 🧠 Reasoning analysis | Examine possible logical weaknesses and consider how to strengthen a statement. |
| 🗳️ Jury ballot | Vote for, against or undecided in your browser, then compare your view with the ruling. |
| 📂 Case dossier | Download a text file containing testimony, the verdict when available and your optional vote. |
| ⏪ Replay | Revisit specific statements on the timeline to see which objections each side answered. |
| 🌐 English, Hindi and Hinglish | Choose a language for spoken practice. Recognition accuracy and available voices depend on your device. |

## How voice debate works

```mermaid
flowchart TD
    A[Speak] --> B[Browser speech recognition]
    B --> C[Editable text draft]
    T[Type instead] --> C
    C --> D[Netlify Function receives topic and turn history]
    D --> E[Gemini generates a counterargument]
    E --> F[Optional judge question and clarification]
    F --> G[Captions and browser speech synthesis]
    G --> H{Your choice}
    H -->|Continue| A
    H -->|Type| T
    H -->|Finish debate| I[Server asks Gemini to judge the record]
    I --> J[Reasoned verdict, replay and dossier]
```

The browser sends text to `POST /api/voice-debate`. A turn request includes the topic, language and prior exchange so the lawyer can respond to specific points. A finish request asks the judge to compare both sides, including their handling of objections and evidence. The API key stays on the server. Browser speech recognition may process audio online.

## Technology stack

| Technology | Responsibility |
|---|---|
| HTML, CSS and JavaScript | Responsive courtroom, captions, controls and transcript |
| CSS animations | Speaker emphasis, character movement and transitions |
| Node.js | Shared debate logic, local HTTP server and local JSON storage |
| Gemini AI | Arguments, rebuttals, evidence questions, reasoning feedback and rulings |
| Web Speech API | Browser speech recognition and spoken replies |
| Netlify Functions | Run server-side API requests on the hosted site |
| GitHub | Version control and reviewable project history |
| Netlify | Hosting and automatic deployments from the connected main branch |

## Limitations and roadmap

- **Evidence:** The judge evaluates testimony without independently retrieving or verifying sources. Fictional witnesses are illustrative. Future work includes source retrieval with separate labels for citations and verified claims.
- **Practice history:** Voice hearings live in the current page. Download the dossier before refreshing. Planned improvements include sign-in, saved hearings and feedback on clarity, relevance, evidence and counterarguments.
- **Multiplayer:** The Node prototype uses local JSON and three-second polling. Hosted storage, authenticated rooms and real-time updates are future work.
- **Public use:** The Netlify function applies an IP-based rate limit. Per-user spending controls, stronger privacy protections and moderation remain future work. Avoid sensitive information.

---

## Developer guide

## Run locally on Windows / macOS / Linux

1. Clone the repository or extract the ZIP and open the folder containing `package.json` in **VS Code**.
2. Install **Node.js 20+** if you do not have it yet. In a VS Code terminal, run `node -v` to check.
3. From that folder, enter:

   ```bash
   npm ci
   npm start
   ```

4. Visit **http://localhost:3000** in a browser.

The frontend uses native browser APIs. The Node server uses Google's Gemini SDK. For automatic server restart during development, use `npm run dev`.

If port 3000 is occupied, set `PORT=3001` in `.env` and open http://localhost:3001 instead.

## Optional: enable Gemini-powered AI agents

Standard hearings can run as a **guided demo with no key**. Voice practice needs live Gemini access. The demo follows meaningful scripted debate stages, but it does not actually reason about an arbitrary question. For live, topic-specific arguments:

1. Make a copy of `.env.example` and name it `.env`.
2. Set `GEMINI_API_KEY=YOUR_KEY_HERE` in `.env` (create an API key in Google AI Studio).
3. The default model is `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` to select another compatible text model.
4. Restart the server with `npm start`.

The key is used **on the server only**, never sent to frontend JavaScript. Please do **not** commit `.env` to GitHub. Gemini API usage is subject to the model's billing/rate limits. Each full AI-vs-AI trial may make multiple Gemini calls.

### Agent design

- Each lawyer drafts an independent opening, then receives the opposing opening and answers it in a rebuttal.
- The judge receives both openings, both rebuttals and the fictional witness statement. The spoken ruling names the stronger side and explains the decision. A closely matched hearing can end in a tie.
- Choose **AI vs AI**, open a case, then select **Play hearing** to hear the cast in order. Pause, mute, and replay controls work during the hearing. Spoken dialogue uses voices installed in the browser or operating system. Captions continue if speech is unavailable.
- A full live AI-vs-AI hearing requests six short Gemini responses. Playback and replay reuse the generated hearing.
- **Human vs AI:** uses the human's actual opening argument, generates an AI opposition, and allows further written rebuttals.
- **Human vs Human:** saves both participants' submissions to a shared room and offers AI moderation when configured.

**The AI judge does not browse or independently verify sources.** This prototype should never imply that an AI-generated claim has been proven. Source-grounding and independent fact verification would require another development phase.

## How Human vs Human sharing works

1. Select **Human vs Human — Invite** and enter a topic.
2. Open the room dialog and click **Create a private room**.
3. Copy the invite link and send it to your friend.
4. Your friend opens the link and types an argument for the opposite side.
5. Room messages are refreshed by **polling every three seconds**.
6. Once both sides have posted, choose **Ask the judge for a verdict**.

For your friend to join from a different device, the Node server must be running on a **publicly accessible hosting service**. A `localhost` link works only on your own computer. Rooms use possession of the invite link as access, not account authentication; do not discuss sensitive information.

## Key project files

```text
verdicta/
├─ public/
│  ├─ index.html       # Entire accessible page and interactive UI
│  ├─ styles.css       # Responsive cinematic design and animations
│  ├─ app.js           # Debate controls, voice, replay, rooms and gallery
│  ├─ courtroom.svg    # Original courtroom art asset
│  ├─ favicon.svg      # Verdicta brand icon
│  ├─ hearing-player.js  # Speech and caption playback
│  └─ voice-debate.js    # Microphone input and finish commands
├─ netlify/functions/api.mjs  # Hosted API adapter
├─ tests/               # API and browser logic tests
├─ data/                # Populated automatically when server starts
├─ server.js            # Backend, AI provider integration, persistence
├─ .env.example         # Optional Gemini configuration
├─ .gitignore           # Excludes private keys and local room state
├─ package.json
└─ README.md
```

## Deploying

Deploy as a **Node.js web service** (for example to Render, Railway, or a VM): start command `npm start`, HTTP port from `PORT`. Keep `GEMINI_API_KEY` in host environment variables. Configure a persistent data volume if you want file-based rooms and gallery to survive redeploys. With purely static hosting such as GitHub Pages or Netlify static, only the browser-side demo can run; **rooms and shared gallery will not persist**.

## Netlify deployment

Netlify builds with `npm run check`, publishes `public`, and bundles `netlify/functions/api.mjs`. Pushes to `main` trigger automatic deployment once the repository is connected. `.netlify/`, `.env` files and local data are excluded from Git.

The existing `/api` routes for status, debates, rebuttals, verdicts, reasoning analysis and sample gallery reads run in Netlify Functions. The original cinematic UI and Node server are preserved.

With Netlify AI Gateway enabled, the server uses the Gemini key and endpoint that Netlify supplies to the function. Gateway requests use the team's Netlify credits. Standard hearings identify guided fallback content. Live voice practice preserves your draft for retry if generation fails. Rooms and public gallery writes require hosted storage and their controls stay disabled on this deployment.

To use your own Google key, open **Project configuration → Environment variables** on the correct Netlify project. Create `GEMINI_API_KEY`, paste the raw key into **Value**, and include the **Production** context and **Functions** scope. Optionally create `GEMINI_MODEL` with the model ID. Redeploy after changing variables. Keep the key out of the frontend and Git.

To enable shared storage, provision a hosted database such as Supabase and implement a transactional room/message/gallery storage adapter with schema migrations. Database credentials alone do not activate rooms in this release. Local `npm start` continues to use JSON persistence, including all room routes. No paid database was created.

Run `npm run check` and `npm test`. Tests cover the local Node API and the Netlify adapter; room test data is isolated in a temporary directory.

### Spoken Human vs AI practice

Open /?mode=voice#court, choose English, Hindi or Hinglish, and select Start voice debate. Browser speech recognition may use online services. Hindi and Hinglish use hi-IN. Accuracy and voice availability depend on the browser and installed voices. No separate transcription key is required.

The browser submits text after two seconds without a recognition update. Focus the draft to edit manually. Pause, switching tabs, and opening the transcript stop listening. The mic stays off during replies. Say "Finish debate" by itself or select Finish debate after an exchange. The judge assesses the arguments and may request evidence during the hearing. This does not verify claims.

POST /api/voice-debate uses the existing server-side Gemini configuration. Each request sends the topic and previous text turns. The live record is held in the page, so download a dossier before refreshing. Provider failures leave the draft available for retry.
