import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { AlbumPage } from "./pages/AlbumPage";
import { ArtistDashboardPage } from "./pages/ArtistDashboardPage";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/albums/:id" element={<AlbumPage />} />
        <Route path="/artist/dashboard" element={<ArtistDashboardPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);

