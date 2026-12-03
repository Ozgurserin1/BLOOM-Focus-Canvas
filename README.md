# BLOOM – Focus Canvas

![BLOOM – Focus Becomes Art](BLOOM_%20Focus%20Becomes%20Art%20Showcase.png)

### Focus Becomes Art

**BLOOM** is an original focus and productivity application that transforms concentration time into evolving neon artwork.

Originally developed as a React Native mobile application for **Smartphone Apps – Assessment 2**, BLOOM is also available as a standalone Windows desktop application.

The project combines creative visualisation, focus management and interactive artwork.

---

## Available Versions

| Platform | Version | Technology | Distribution |
|---|---|---|---|
| iPhone / Mobile | v1.0.0 | React Native / Expo | Source code and Expo Go |
| Windows Desktop | v1.1.0 | React Native Web / Electron | Inno Setup installer |

### Download BLOOM

**Windows Desktop v1.1.0**

[Download BLOOM Windows Installer](https://github.com/Ozgurserin1/BLOOM-Focus-Canvas/releases/tag/windows-v1.1.0)

Download `BLOOM_Setup_v1.1.0.exe` from the release assets.

**Mobile v1.0.0**

[Download BLOOM Mobile Source](https://github.com/Ozgurserin1/BLOOM-Focus-Canvas/releases/tag/v1.0.0)

The mobile version is designed for development and testing through Expo Go.

---

## Features

- Seven artwork patterns: Spiral, Flower, Star, Orbit, Portrait, Hourglass and My Photo
- Focus timer with 1, 15, 25 and 45-minute sessions
- Start, Pause, Resume and Reset controls
- Progressive neon artwork generated throughout focus sessions
- Colourful geometric visualisations
- Offline photo-to-neon tracing
- Camera and photo library integration
- Fullscreen artwork viewing
- Informative "How BLOOM Works" modal
- Relaxing focus sounds and volume controls
- Animated session completion celebration

---

## Windows Desktop Installation

### Requirements

- A compatible 64-bit Windows computer
- Sufficient disk space for the application

**Node.js, Expo, VS Code and Inno Setup are not required for end users.**

### Installation Instructions

1. Open the [Windows release page](https://github.com/Ozgurserin1/BLOOM-Focus-Canvas/releases/tag/windows-v1.1.0).
2. Download `BLOOM_Setup_v1.1.0.exe`.
3. Run the installer.
4. Follow the installation wizard.
5. Complete the installation.
6. Launch BLOOM from the Start menu or desktop shortcut, if created.

The Windows installer is created using **Inno Setup**.

**Security notice:** This release does not have a publicly trusted code-signing certificate. Windows Smart App Control may prevent installation on some computers. Do not disable Windows security protections to run the application.

---

## Mobile Development Setup

### Requirements

- Node.js and npm
- Expo Go on a compatible mobile device
- A development computer

### Instructions

1. Clone the repository or download the mobile source code.
2. Open the project directory.
3. Install dependencies:

```bash
npm install
```

4. Start Expo:

```bash
npx expo start --clear
```

5. Open Expo Go on your mobile device.
6. Scan the QR code displayed by Expo.

For local connections, the computer and mobile device should normally use the same Wi-Fi network.

---

## How to Use BLOOM

1. Choose an artwork pattern.
2. Select a focus duration.
3. Press **Start Focus**.
4. Watch your neon artwork gradually develop.
5. Pause or resume your session whenever needed.
6. Complete your session to reveal your artwork.
7. Explore your artwork in fullscreen mode.

---

## My Photo – Offline Processing

The My Photo feature allows users to select an image from their photo library or capture a new photograph.

BLOOM converts the selected image into neon-style drawing paths using JavaScript-based image processing and edge tracing.

Photo tracing does not require a Python server, cloud processing or an external tracing API.

Results may vary according to image quality, lighting, contrast and background complexity.

---

## Technologies

### Mobile Application

- JavaScript
- React Native
- React Hooks
- Expo SDK 58
- React Native SVG
- Expo ImagePicker
- Expo ImageManipulator
- Expo FileSystem
- Expo Audio
- jpeg-js

### Windows Desktop Application

- React Native Web
- Electron
- Node.js for development and packaging
- Local asset server
- Inno Setup 7
- GitHub Actions

---

## Repository Branches

| Branch | Purpose |
|---|---|
| `main` | Original React Native mobile application |
| `windows-rebuilt` | Windows desktop application source code |

The Windows implementation is maintained separately to preserve the original mobile application.

---

## Project Structure

- `App.js` – Application interface, timer and controls
- `BloomArt.js` – Geometric neon artwork
- `HourglassArt.js` – Hourglass visualisation
- `NeonPhotoArt.js` – Photo-based artwork rendering
- `OfflinePhotoTracer.js` – Offline image processing
- `PortraitArt.js` – Portrait artwork
- `PortraitPaths.js` – Portrait path data
- `assets/` – Images, icons and audio resources

The Windows branch also contains Electron configuration, desktop packaging files and related utilities.

---

## Testing

### Mobile

The mobile application has been manually tested on an iPhone using Expo Go.

Testing has covered timer operation, artwork rendering, modal interaction, photo selection, offline tracing and focus-session completion.

### Windows

The Windows application has been packaged as an Electron desktop application.

A locally built application has been launched successfully, and its interface has been displayed on Windows.

An Inno Setup installation wizard has also been generated and opened successfully.

Complete installation, feature compatibility and reliable operation across different Windows computers have not yet been fully verified.

---

## Known Limitations

- Some Windows security configurations may block the unsigned installer.
- Installation on other computers requires additional verification.
- Photo tracing quality depends on image complexity and contrast.
- Automatic background removal is not implemented.
- Completed artwork is not currently saved persistently.
- Some accessibility improvements remain possible.
- Android and independently distributed mobile builds have not been fully verified.

---

## Academic Information

**Module:** Smartphone Apps

**Assessment:** Assessment 2

**Application:** BLOOM – Focus Canvas

**Original mobile framework:** React Native / Expo

**Developer:** Ozgur Serin

---

## Licence

See the `LICENSE` file included in this repository.

---

**BLOOM – Focus Becomes Art**
