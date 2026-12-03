
# BLOOM – Focus Canvas

**Focus Becomes Art**

BLOOM is an original React Native mobile application developed for Smartphone Apps Assessment 2.

The application transforms focus sessions into evolving neon artwork.

## Features

- Seven artwork options: Spiral, Flower, Star, Orbit, Portrait, Hourglass and My Photo
- Focus timer: 1, 15, 25 and 45 minutes
- Start, Pause, Resume and Reset controls
- Progressive neon artwork
- Five neon colour palettes
- Offline photo-to-neon tracing
- Camera and photo library support
- Fullscreen artwork viewing
- Informative "How BLOOM Works" modal
- Focus sounds and volume controls
- Session completion display

## Technologies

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

## Installation

### Requirements

- Node.js and npm
- Expo Go on a compatible mobile device
- A computer with internet access for initial setup

### Instructions

1. Open the GitHub repository.
2. Select **Code > Download ZIP**.
3. Extract the downloaded ZIP file.
4. Open the BLOOM project folder in VS Code.
5. Open a terminal inside the project folder.
6. Install dependencies:

    npm install

7. Start Expo:

    npx expo start --clear

8. Open Expo Go on your mobile device.
9. Scan the QR code displayed by Expo.

The computer and mobile device should normally be connected to the same Wi-Fi network.

## How to Use BLOOM

1. Choose an artwork pattern.
2. Select a focus duration.
3. Press Start to begin the session.
4. Watch the neon artwork develop as time passes.
5. Pause or resume the timer when needed.
6. View the completed artwork at the end of the session.

## My Photo – Offline Processing

The My Photo feature allows users to select an image from their photo library or take a new photograph.

BLOOM processes the image locally on the device using JavaScript-based image processing and edge tracing.

The feature does not require a Python server, cloud processing or an external API.

Tracing results depend on image quality, lighting, contrast and background complexity.

## Project Structure

- App.js – Main application interface, timer and controls
- BloomArt.js – Geometric neon artwork
- HourglassArt.js – Hourglass visualisation
- NeonPhotoArt.js – Photo-based artwork rendering
- OfflinePhotoTracer.js – Offline image processing
- PortraitArt.js – Portrait artwork
- PortraitPaths.js – Portrait path data
- assets/ – Images, icons and audio resources

## Testing

BLOOM has been manually tested on an iPhone using Expo Go.

Testing includes timer operation, artwork rendering, information modal, photo selection, offline photo tracing and focus session completion.

Android and standalone production builds have not been fully verified.

## Known Limitations

- Photo tracing quality varies depending on image complexity.
- Background removal is not implemented.
- Completed artwork is not currently saved persistently.
- Some visual elements may require further accessibility improvements.

## Academic Information

Module: Smartphone Apps

Assessment: Assessment 2

Application 1: BLOOM – Focus Canvas

Framework: React Native and Expo

## Licence

See the LICENSE file included in this repository.
