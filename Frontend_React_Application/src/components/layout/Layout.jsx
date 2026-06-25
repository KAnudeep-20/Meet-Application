import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import DevAccountSwitcher from "../common/DevAccountSwitcher.jsx";

/**
 * Layout — Root layout component that wraps all pages.
 * 
 * Architecture:
 *   <Header />        ← persists across all route changes (never re-mounts)
 *   <main>
 *     <Outlet />      ← child route content swaps here
 *   </main>
 *
 * Used as a Layout Route in App.jsx:
 *   <Route element={<Layout />}>
 *     <Route path="/" element={<Home />} />
 *     ...
 *   </Route>
 */
export default function Layout() {
  return (
    <>
      <Header />
      <main className="app-main" id="app-main">
        <Outlet />
      </main>
      <DevAccountSwitcher />
    </>
  );
}
