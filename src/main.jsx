import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Admin from "./pages/Admin.jsx";
import RSVP from "./pages/RSVP.jsx";
import "./index.css";

const router = createBrowserRouter([
  { path: "/", element: <Admin /> },
  { path: "/rsvp", element: <RSVP /> },
  { path: "/rsvp/:week", element: <RSVP /> },
  { path: "/rsvp/m/:matchId", element: <RSVP /> },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
