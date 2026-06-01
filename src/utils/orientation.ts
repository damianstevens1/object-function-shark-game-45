export function requestPortraitLock() {
  const orientation = screen.orientation as ScreenOrientation & {
    lock?: (orientation: "portrait") => Promise<void>;
  };

  if (!orientation?.lock) {
    return;
  }

  orientation.lock("portrait").catch(() => {
    // iPhone Safari usually ignores this unless the app is installed/fullscreen.
  });
}
