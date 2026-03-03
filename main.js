const { app, BrowserWindow } = require("electron");
const path = require("path");
//this store thing is for remembering the window position and size when we close and open the app again
//import Store from "electron-store";


let store; // Declare store variable

async function createWindow() {
    const { default: Store } = await import('electron-store');
    const store = new Store();  
    
    const windowState = store.get("windowState");

    const win = new BrowserWindow({    
        //width : 400, //previously for fixed size
        //height : 600,
        width: windowState?.width || 400,
        height: windowState?.height || 600,
        x: windowState?.x,
        y: windowState?.y,
        //For keeping on top of everything
        alwaysOnTop: true,
        //For making the window transparent and frameless
        transparent: true,// its working simulaneouslty with the frame false and also for making the background transparent
        frame: false,// for removing the default title bar and borders, if its true then resizing is gone as the OS also puts its own functionality over electron

        //for making the background transparent, the last two digits are for opacity in hex
        backgroundColor: "#00000000", 

        //for resizing at will
        resizable: true,

        webPreferences: {
        preload: path.join(__dirname, "preload.js"),
        contextIsolation: true,
        nodeIntegration: false,
        },
    }
);

  // For remembering the window position and size
  win.on("close", () => {
    const bounds = win.getBounds();
    store.set("windowState", bounds);
  });

  win.setIgnoreMouseEvents(false);

  //for loading the particular site
  win.loadURL("https://chatgpt.com");

  win.webContents.on("did-finish-load", () => {
        win.webContents.insertCSS(`      

            html, body, #__next, main {
                background: transparent !important;
            }

            html, body {
                border-radius: 20px; /*for round corners also*/
                overflow: auto !important;
                margin:0;
                padding:0;

            /* Glass overlay */
                body::before {
                    content: "";
                    position: fixed;
                    inset: 0;
                    background: rgba(30, 30, 30, 0.35);
                    backdrop-filter: blur(20px);
                    -webkit-backdrop-filter: blur(20px);
                    z-index: -1;
                }

                /*for making the background transparent and also for giving it a nice color with some opacity*/
                background: rgba(30,30,30,0.4) !important; 
                
                /*for making the background blur which is a nice effect when we have a transparent background*/
                backdrop-filter: blur(10px) !important; 
            }

            /* For creating draggable header area as before it was not taking muse dragg :: which was this code :: 
             body { 
                -webkit-app-region: drag; 
                }
            */

            .drag-bar {
                height: 30px;
                -webkit-app-region: drag;
            }
            

            /* Remove full body drag */
                body {
                    -webkit-app-region: no-drag;
                }
            
            /*Allow interaction on clickable elements*/
            button, input, textarea, a, div[role="button"] { -webkit-app-region: no-drag; 
            }

        `);
        //for proper mouse 2 finger dragging on the window
       win.webContents.executeJavaScript(`
            const dragBar = document.createElement('div');
            dragBar.className = 'drag-bar';
            dragBar.style.position = 'fixed';
            dragBar.style.top = '0';
            dragBar.style.left = '0';
            dragBar.style.right = '0';
            dragBar.style.zIndex = '9999';
            document.body.prepend(dragBar);
        `);
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
