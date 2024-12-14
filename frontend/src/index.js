// react
import React from "react";
import { createRoot } from "react-dom/client";

// files
import App from "./App";
import "./index.css";

// After (React 18 and later):
const root = document.getElementById("root");
const rootInstance = createRoot(root);
rootInstance.render(<App />);
