<div align="center">

# svg2video

**Make videos with code.**

Turn animated SVGs into MP4s with sound on your own machine.<br>
Built for developers and AI coding agents.

[![npm version](https://img.shields.io/npm/v/svg2video?color=cb3837)](https://www.npmjs.com/package/svg2video)
[![skills.sh installs](https://skills.sh/b/alekschen/svg2video)](https://skills.sh/alekschen/svg2video/svg2video)
[![CI](https://github.com/AleksChen/svg2video/actions/workflows/ci.yml/badge.svg)](https://github.com/AleksChen/svg2video/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-31786b)](package.json)

| One photo | One meme |
| :---: | :---: |
| ![Muscular Doge sticker on a patterned background](examples/doge/source.jpg) | ![Doge celebrates zero failures, freezes at zero tests found, then starts dancing again](https://raw.githubusercontent.com/AleksChen/svg2video/b9c839e603b5f6f17dc436bf69bd204a5312d0ef/examples/doge/preview.gif) |

**0 FAILED.** Cue the confetti. Then the test runner reports **0 TESTS FOUND.**

[More Doge memes](#doge-remixes) · [Make your own](#from-one-image-to-a-meme-video) · [Run demo](#quick-start)

</div>

Change a caption, move the zoom by half a second, or swap the soundtrack. The SVG stays editable. **Local renders use zero model tokens** and need no API key. [Agent costs vary](#token-usage).

## Quick start

With **Node.js 22+**, **FFmpeg** (including ffprobe) and **Chrome** installed, run the built-in rocket demo in any folder. [Set up your platform](#first-time-setup) if you need these tools.

```sh
npx svg2video demo
```

Open **`out/orbit.mp4`** to watch a six-second orbit at 1280 × 720. The [npm package](https://www.npmjs.com/package/svg2video) includes this scene. The [Doge walkthrough](#from-one-image-to-a-meme-video) uses a separate photo and score.

[Install the Agent Skill](#agent-skills) · [CLI options](#render-a-scene) · [Film gallery](#film-gallery) · [Video reconstruction](#reconstruct-a-reference) · [Help](#troubleshooting)

### First-time setup

Choose your platform if you need Node.js, FFmpeg or a browser. The commands install a matching Chromium build and verify H.264 video and AAC audio. Skip the browser installation if Google Chrome is already available.

<details>
<summary><strong>macOS</strong> · Terminal and Homebrew</summary>

Install missing tools with [Homebrew](https://brew.sh/). If you manage Node.js with nvm, omit `node` from the brew command and run `nvm install 22`.

```sh
brew install node ffmpeg
npx svg2video install-browser
npx svg2video doctor
npx svg2video demo
open out/orbit.mp4
```

</details>

<details>
<summary><strong>Windows 11</strong> · PowerShell and WinGet</summary>

```powershell
winget install --id OpenJS.NodeJS.LTS --exact
winget install --id Gyan.FFmpeg --exact
```

Open a new PowerShell window so PATH includes the installed tools. Use `npx.cmd` and `npm.cmd` in the remaining examples if PowerShell blocks scripts.

```powershell
npx.cmd svg2video install-browser
npx.cmd svg2video doctor
npx.cmd svg2video demo
Invoke-Item .\out\orbit.mp4
```

For WSL, follow the Linux instructions inside the distribution.

</details>

<details>
<summary><strong>Linux</strong> · Ubuntu 24.04 or Debian 12</summary>

Install [Node.js 22+ with npm](https://nodejs.org/en/download) first. If you use nvm, run `nvm install 22`. The browser installer may request sudo to install system libraries.

```sh
sudo apt-get update
sudo apt-get install -y ffmpeg
npx svg2video install-browser --with-deps
npx svg2video doctor
npx svg2video demo
ffprobe -v error -show_entries stream=width,height,nb_frames,duration out/orbit.mp4
```

Expect 180 frames in six seconds. On a desktop, run `xdg-open out/orbit.mp4` to watch it.

</details>

### Run with npx

Use your own [trusted SVG](SECURITY.md) or try the [copyable animation](#write-a-frame-function). Paths are relative to the folder where you run the command.

```sh
npx svg2video render scene.svg out/movie.mp4
```

| Goal | Command |
| --- | --- |
| List commands and options | `npx svg2video --help` |
| Check the render environment | `npx svg2video doctor` |
| Add an audio track | `npx svg2video scene.svg out/movie.mp4 --audio music.wav` |
| Pin the demo to a specific release | `npx svg2video@0.1.0 demo` |

## Doge remixes

One sticker, three developer stories. Each scene runs for eight seconds. **Select a preview to download the MP4 with sound.**

| Bug fix | Cloud bill | First sale |
| :---: | :---: | :---: |
| [![Doge fixes one bug and gets surrounded by 27 more](https://github.com/AleksChen/svg2video/releases/download/doge-trio/bug.gif)](https://github.com/AleksChen/svg2video/releases/download/doge-trio/bug.mp4) | [![Doge rides a rocket to a million users, sees the bill and retreats to localhost](https://github.com/AleksChen/svg2video/releases/download/doge-trio/bill.gif)](https://github.com/AleksChen/svg2video/releases/download/doge-trio/bill.mp4) | [![Doge celebrates a $9.99 sale and gets a message from Mom](https://github.com/AleksChen/svg2video/releases/download/doge-trio/mom.gif)](https://github.com/AleksChen/svg2video/releases/download/doge-trio/mom.mp4) |

[Download all three with sound](https://github.com/AleksChen/svg2video/releases/download/doge-trio/trio.mp4) · [Remix in code](#remix-without-an-agent)

**Try the timing trick.** Freeze the action at 3 seconds. Reveal the result at 3.55 seconds. In *First sale*, hold the sender’s name back for one more second. That extra beat turns a payment notification into the punchline.

## From one image to a meme video

The joke depends on timing. Doge freezes half a second before the zoom. The music stays off just long enough for two cricket chirps.

**Try it with your photo.** Save a PNG as `photo.png` in a working folder. Give a [coding agent](#agent-skills) access to that folder and a terminal, then paste this prompt.

```text
Use svg2video to make an 8-second, 1080 × 1080 reaction meme at 30 fps.
Embed photo.png in a self-contained SVG and clip around the subject.
0 s     Show “ME WHEN I SEE / 0 FAILED”. Start the dance and confetti.
4 s     Freeze the dance and cut the music. Show “0 PASSED / 0 FAILED”.
4.5 s   Zoom in on the face. Reveal “0 TESTS FOUND”. Add two cricket chirps.
6.25 s  Bring back the beat and the dance. Caption it “STILL GREEN.”
Synthesize the soundtrack locally. Keep the captions in an editable array.
Render the MP4, check the reveal and audio sync, and return the SVG, WAV
and MP4 for review. Leave the original photo untouched.
```

The agent writes the motion. The renderer samples it at 240 timestamps. In the Doge example a clip path preserves the texture of the original 554 × 554 PNG. The captions, rays and confetti are separate SVG elements.

### Remix without an agent

Save the [Still Green robot scene](examples/still-green/scene.svg) as `scene.svg` and the [Doge score](examples/doge/score.mjs) as `score.mjs` in the same folder. Review the [code before running it](SECURITY.md). The robot follows the same cues as Doge.

```sh
node score.mjs
npx svg2video render scene.svg out/meme.mp4 --fps 30 --audio doge-beat.wav
```

Open **`out/meme.mp4`** for the eight-second version with sound. For a quick remix, replace `STILL GREEN.` in the SVG’s `beats` array with `SHIP IT.` and rerun just the second command.

<details>
<summary>Preview the editable robot scene</summary>

<p align="center">
  <a href="examples/still-green/scene.svg"><img src="https://raw.githubusercontent.com/AleksChen/svg2video/b9c839e603b5f6f17dc436bf69bd204a5312d0ef/examples/still-green/preview.gif" width="540" alt="A robot dances, freezes at zero tests found and goes back to dancing."></a>
</p>

</details>

### Doge sound design

The GIF is silent. The [JavaScript score](examples/doge/score.mjs) synthesizes the full eight-second soundtrack at 48 kHz. Each sound starts at a fixed time so the punchline lands on the same frame every time.

| Time | Picture | Sound |
| --- | --- | --- |
| 0–4 s | Victory dance | A kick and chords play at 120 BPM. Short bursts of noise fill the offbeats. A bright chime rings at 1 s. |
| 4 s | Doge freezes | The beat cuts out and a tone slides down in pitch. |
| 4.5 s | `0 TESTS FOUND` | A bass hit accents the close-up. Two cricket chirps follow at 5.13 and 5.58 s. |
| 6.25 s | `STILL GREEN.` | The chime and beat return together. |

Run `node score.mjs` to write `doge-beat.wav`. Listen to the WAV on its own or use `--audio` to have FFmpeg encode it as AAC in the MP4.

### Token usage

Rendering and re-rendering an existing scene locally costs **0 model tokens**. Agent usage depends on the prompt, conversation history, media inputs and revisions.

<details>
<summary>Measured example · Doge authoring session, including cached context</summary>

The coding agent used the following tokens in the session turn that created the Doge preview.

| Token category | Recorded tokens |
| --- | ---: |
| Uncached input | 7,997 |
| Cached input | 1,734,910 |
| Output | 3,527 |
| **Total** | **1,746,434** |

The turn included writing the animation and audio code, checking the preview and editing repository files. Repeated reads of a long conversation accounted for most of the cached input. Usage varies with context, model calls and revisions.

These counts describe one conversation turn. Use your provider’s usage report and pricing to estimate your own authoring cost.

</details>

## Agent Skills

Give your coding agent a [workflow for writing SVG scenes, rendering MP4s and checking the result](.agents/skills/svg2video/SKILL.md). Choose **one** installation method in the project where you want to make videos.

### Install with the Skills CLI

```sh
npx skills add AleksChen/svg2video
```

Select **svg2video**, your agent and **project** scope. To preview the available skills without installing anything, append `--list`. For a specific client, use a command below.

| Client | Project install |
| --- | --- |
| Codex | `npx skills add AleksChen/svg2video -p -s svg2video -a codex` |
| Claude Code | `npx skills add AleksChen/svg2video -p -s svg2video -a claude-code` |
| Gemini CLI | `npx skills add AleksChen/svg2video -p -s svg2video -a gemini-cli` |
| Cursor | `npx skills add AleksChen/svg2video -p -s svg2video -a cursor` |
| GitHub Copilot | `npx skills add AleksChen/svg2video -p -s svg2video -a github-copilot` |

Check the project with `npx skills list -p`. The [Skills CLI](https://github.com/vercel-labs/skills) uses `.agents/skills/svg2video` for the shared skill and links or copies it into `.claude/skills` for Claude Code. Use `npx skills update svg2video -p` to refresh a Skills CLI install.

<details>
<summary>Alternative · Copy the skill bundled in the svg2video npm package</summary>

Open the folder where your agent will create videos. For repeatable runs in an npm project, save the renderer as a development dependency.

```sh
npm install --save-dev svg2video
```

Choose **one** command to install the bundled skill for your client.

| Client | Install in the current project |
| --- | --- |
| [Codex](https://learn.chatgpt.com/docs/build-skills) | `npx svg2video skills install codex` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `npx svg2video skills install claude` |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `npx svg2video skills install gemini` |
| [Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) | `npx svg2video skills install copilot` |
| Cursor | `npx svg2video skills install cursor` |

Codex, Gemini CLI and Cursor share `.agents/skills/svg2video`. Claude Code uses `.claude/skills/svg2video` and Copilot uses `.github/skills/svg2video`.

The npm installer copies one file and preserves local edits. To update a modified skill, compare your copy with the bundled version and merge your changes.

</details>

### Try the skill

The skill provides instructions. The first `npx svg2video` run can download the renderer. Check [platform requirements](#first-time-setup) and run `npx svg2video doctor` before rendering.

Start a fresh agent session in that folder. Mention `$svg2video` in Codex, invoke `/svg2video` in Claude Code, or ask your agent to use the svg2video skill. Try this without any external assets.

```text
Use the svg2video skill to make a six-second animation of a paper plane
looping through the clouds. Render at 1280 × 720 and 30 fps. Check the
loop and return the editable SVG and local MP4 for review.
```

The skill guides a coding agent through scene design, rendering and verification. It needs local file and terminal access. For chat-only sessions, see [the prompt examples](#copy-a-prompt).

## Use an agent

Give your agent access to the project folder and terminal. Cloud agents need the same files and dependencies in their own workspace. The renderer requires no model API key.

### Copy a prompt

**Remix a scene** · Open the [source checkout](#source-checkout) for this example.

```text
Read AGENTS.md and run the environment check. Copy the Still Green
example into projects/build. Change the setup to “IT WORKS” and the
punchline to “ON MY MACHINE”. Keep the eight-second timing.
Render at 1280 × 720, inspect the reveal at 4.5 seconds and return
the editable SVG and MP4 for local review.
```

For a photo-based version, copy the [Doge prompt](#from-one-image-to-a-meme-video).

<details>
<summary><strong>Use a chat window without terminal access</strong> · ChatGPT, Claude or Gemini</summary>

```text
Write a complete 1280 × 720 SVG with data-duration="6". Animate a tiny
rocket flying around a planet. Use inline SVG shapes and SMIL animation.
Keep the file self-contained. Return only the SVG source.
```

Review the code, save it as `scene.svg` and run `npx svg2video render scene.svg out/preview.mp4`. To work in a cloud agent, make the media and dependencies available in its workspace.

</details>

## Film gallery

<div align="center">

<a href="https://github.com/AleksChen/svg2video/releases/download/sunrail-demo/sunrail.mp4"><img src="https://raw.githubusercontent.com/AleksChen/svg2video/b9c839e603b5f6f17dc436bf69bd204a5312d0ef/examples/sunrail/preview.gif" width="760" alt="Sunrail. A cat pilot races through a mountain valley, crosses a glowing gate and loops under the stars."></a>

**Sunrail** · 16 seconds · 480 frames · [Download 1080p with sound](https://github.com/AleksChen/svg2video/releases/download/sunrail-demo/sunrail.mp4) · [SVG](examples/sunrail/flight.svg) · [Score](examples/sunrail/score.js)

</div>

<p align="center">
  <a href="examples/orbit.svg"><img src="https://raw.githubusercontent.com/AleksChen/svg2video/b9c839e603b5f6f17dc436bf69bd204a5312d0ef/examples/orbit.gif" width="540" alt="A rocket crosses in front of and behind the rings of a planet."></a>
</p>

| Scene | What to learn | Output |
| --- | --- | --- |
| [Orbit](examples/orbit.svg) | Orbital motion and layer order | 6 s · 720p |
| [Still Green](examples/still-green/scene.svg) | Caption timing and expression changes | 8 s · 720p |
| [Sunrail](examples/sunrail/flight.svg) | Parallax and music synchronization | 16 s · 1080p |

### Source checkout

The npm package includes the renderer, Orbit and the Agent Skill. Clone the repository for the other demos, tests and optional [Python reconstruction tools](docs/reconstruction.md). After [platform setup](#first-time-setup), use Git to download the source.

```sh
git clone https://github.com/AleksChen/svg2video.git
cd svg2video
npm ci
npm run showcase
```

**[Sunrail](examples/sunrail/flight.svg)** · Open `out/sunrail.mp4`. Four mountain layers scroll at different speeds. The plane crosses the light gate at frame 240, eight seconds into a [120 BPM score](examples/sunrail/score.js).

## Choose a workflow

| Starting point | What to do | What stays editable |
| --- | --- | --- |
| A short brief | [Direct an agent](#use-an-agent) to write a scene | Shapes, captions, sound and timing |
| A photo or sticker | Embed the pixels in SVG and animate a clip path | Framing, masks and effects |
| A reference video | [Scan frames, select objects and trace layers](docs/reconstruction.md) | Traced paths, positions and motion code |
| An animated SVG | [Render it directly](#render-a-scene) | The original source file |

### Reconstruct a reference

The experimental Python tools scan decoded frames, flag candidate cuts and extract selected subjects. Supply a box or mask for each object, review its outline and repair the background where needed. Reuse the resulting layers across frames.

```text
image or video  →  frame analysis  →  selected pose + masks
                                              ↓
finished MP4    ←  animated SVG    ←  traced layers + motion.js
```

The workflow needs human or agent judgment for identities, missing details and new poses. See the [Python 3.12 walkthrough](docs/reconstruction.md) for macOS, Windows and Linux.

## Render a scene

Supply a local animated SVG and, optionally, a soundtrack. Render only [trusted SVG files](SECURITY.md) because embedded scripts run in Chromium.

```sh
npx svg2video render scene.svg out/hd.mp4 --width 1920 --height 1080 --fps 30
npx svg2video render scene.svg out/scored.mp4 --audio music.wav
```

| Option | Behavior |
| --- | --- |
| --duration | Seconds. Defaults to the SVG root's data-duration, then 5. |
| --fps | Integer from 1 to 120. Defaults to 30. |
| --width, --height | Positive even pixel dimensions. Defaults to the viewBox or SVG size. |
| --audio | First audio track of a local file. Short tracks receive silence and long tracks are trimmed. |
| --background | CSS color for transparent areas. Defaults to black. |

The renderer verifies dimensions, frame count and duration before replacing an existing output. Embed external images and fonts.

## Write a frame function

Save this as `dot.svg` and run `npx svg2video render dot.svg out/dot.mp4`.

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" data-duration="3">
  <circle id="dot" cx="40" cy="180" r="30" fill="orange"/>
  <script><![CDATA[
    window.renderFrame = ({time}) => {
      document.getElementById('dot').setAttribute('cx', 40 + 180*time);
    };
  ]]></script>
</svg>
```

For each zero-based frame, the renderer seeks SMIL and CSS animations to `time = frame / fps`, then awaits the optional `window.renderFrame({frame, fps, time})`. Total frames equal `round(duration * fps)`. Static images stay still unless you supply motion.

Compute poses from absolute time and use seeded randomness. Pin the browser, system fonts and FFmpeg for repeatable output. In a [source checkout](#source-checkout), run `npm test` to check local rendering.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Node fails before npm starts | Run `node --version`. Check `command -v node` or `Get-Command node`. With nvm on macOS/Linux run `nvm use 22`. |
| The doctor fails on encoding | Check `ffmpeg -version`, `ffprobe -version` and `ffmpeg -encoders` for libx264 and AAC. |
| The image stays still | Check that the SVG contains SMIL, CSS animation or a frame function. |
| A font or image is missing | Embed it as a data URI and verify the file opens locally. |
| The frame is cropped or padded | Match the output aspect ratio to the viewBox. Use an even width and height. |
| An agent only replies with code | Give it terminal access or use the [chat workflow](#copy-a-prompt). |

<details>
<summary><strong>Chromium launch errors and custom browser paths</strong></summary>

If Chromium cannot launch, run `npx svg2video install-browser` (add `--with-deps` on Linux). The renderer can fall back to installed Google Chrome when the bundled browser is missing. To select a specific executable, set `SVG2VIDEO_CHROME` before rendering.

**macOS · zsh**

```sh
export SVG2VIDEO_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

**Windows · PowerShell**

```powershell
$env:SVG2VIDEO_CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

**Linux · bash**

```sh
export SVG2VIDEO_CHROME="/usr/bin/chromium"
```

</details>

## Community

**Made a remix?** [Share it in an issue](https://github.com/AleksChen/svg2video/issues/new) with a short preview and the timing or code change that made it work. Only share assets you have permission to publish.


[Report a bug](https://github.com/AleksChen/svg2video/issues/new/choose) with a minimal shareable SVG, the command you ran, your OS and the first affected frame. Use [private reporting](SECURITY.md) for security issues.

Maintained by [AleksChen](https://github.com/AleksChen) and [contributors](https://github.com/AleksChen/svg2video/graphs/contributors). To contribute, run `npm test` and follow the [contribution guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE). Third-party tools and user-supplied assets retain their own licenses.
