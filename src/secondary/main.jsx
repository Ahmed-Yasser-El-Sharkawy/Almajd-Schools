// Registers the service worker: this page is part of the installed app too.
import "../lib/pwa.js"
import React from "react"
import ReactDOM from "react-dom/client"
import SecondaryApp from "./SecondaryApp.jsx"
import "../index.css"

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <SecondaryApp />
  </React.StrictMode>,
)
