
"use strict";

const { app, BrowserWindow, shell, dialog, screen } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const {
  createAssetServer,
  listenLocal,
} = require("./local-asset-server.cjs");

let server = null;
let mainWindow = null;
let baseUrl = "";
let logFile = "";

function record(message) {
  const entry = `${new Date().toISOString()} ${String(message)}\n`;

  try {
    if (logFile) {
      fs.appendFileSync(logFile, entry);
    }
  } catch {}

  console.log(entry.trim());
}

function createWindow() {
  const { workAreaSize } = screen.getPrimaryDisplay();

  const windowWidth = Math.min(430, workAreaSize.width);
  const windowHeight = Math.min(760, workAreaSize.height);

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    minWidth: Math.min(390, windowWidth),
    minHeight: Math.min(600, windowHeight),
    resizable: true,
    center: true,
    autoHideMenuBar: true,
    backgroundColor: "#06090F",
    title: "BLOOM Focus Canvas Desktop",

    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  mainWindow.webContents.on(
    "did-fail-load",
    (event, code, description, validatedURL, isMainFrame) => {
      record(`Load error ${code}: ${description} (${validatedURL})`);

      if (isMainFrame) {
        dialog.showErrorBox(
          "BLOOM loading error",
          `${description}\n\nLog: ${logFile}`
        );
      }
    }
  );

  mainWindow.webContents.on(
    "console-message",
    (...args) => {
      record("Browser console: " + JSON.stringify(args.slice(1)));
    }
  );

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) {
      shell.openExternal(url).catch(record);
    }

    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(baseUrl)) {
      event.preventDefault();
    }
  });

  mainWindow.loadURL(baseUrl).catch((error) => {
    record(error.stack || error);

    dialog.showErrorBox(
      "BLOOM startup error",
      `${error}\n\nLog: ${logFile}`
    );
  });
}

app.whenReady().then(async () => {
  try {
    logFile = path.join(
      app.getPath("userData"),
      "bloom-desktop.log"
    );

    server = createAssetServer(
      path.join(__dirname, "dist")
    );

    baseUrl = await listenLocal(server);

    record("BLOOM local server: " + baseUrl);

    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  } catch (error) {
    record(error.stack || error);

    dialog.showErrorBox(
      "BLOOM startup error",
      `${error}\n\nLog: ${logFile}`
    );

    app.quit();
  }
});

app.on("before-quit", () => {
  if (server) {
    server.close();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
