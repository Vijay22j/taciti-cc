import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";

// Layout + pages
import AppShell from "./layouts/AppShell.jsx";
import Club from "./pages/Club.jsx";
import Leagues from "./pages/Leagues.jsx";
import Media from "./pages/Media.jsx";
import Admin from "./pages/Admin.jsx";
import RSVP from "./pages/RSVP.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <Club /> }, // club homepage
      { path: "leagues", element: <Leagues /> },
      { path: "media", element: <Media /> },
      { path: "admin", element: <Admin /> }, // your existing admin screen
    ],
  },
  { path: "/rsvp", element: <RSVP /> },
  { path: "/rsvp/:week", element: <RSVP /> },
  { path: "/rsvp/m/:matchId", element: <RSVP /> },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
