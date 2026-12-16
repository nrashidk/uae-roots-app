import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "../lib/pixel";

// PageView is fired from here rather than from Meta's own snippet, for two
// reasons: this app is a single page, so the snippet would count only the
// first document load and miss every route change after it; and routing it
// through src/lib/pixel.js means the share-token guard there applies to every
// view, which a <script> tag in index.html could not do.
//
// Renders nothing. Must sit inside BrowserRouter — useLocation needs it.
//
// Note: under StrictMode in development this effect runs twice per route, so
// expect doubled PageViews locally. Production builds do not do this.
export default function PixelTracker() {
  const location = useLocation();

  useEffect(() => {
    trackPageView();
  }, [location.pathname]);

  return null;
}
