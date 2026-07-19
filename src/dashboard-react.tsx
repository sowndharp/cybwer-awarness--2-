import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import BlackWolfAI from "./components/ai/BlackWolfAI";
import "./index.css";

const container = document.getElementById("black-wolf-ai-root");
if (container) {
  createRoot(container).render(
    <StrictMode>
      <BlackWolfAI />
    </StrictMode>
  );
} else {
  console.error("Failed to find black-wolf-ai-root element to mount the AI assistant.");
}
