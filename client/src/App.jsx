import React from "react";
import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./routes/index.jsx";
import { SidebarProvider } from "./contexts/SidebarContext.jsx";

export default function App() {
  return (
    <SidebarProvider>
      <Router>
        <AppRoutes />
      </Router>
    </SidebarProvider>
  );
}
