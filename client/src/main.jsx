import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/site.css";
import "./styles/library.css";

// No <StrictMode>: it mounts effects twice in development, and the existing pages attach
// their own DOM listeners when mounted.
createRoot(document.getElementById("root")).render(<App />);
