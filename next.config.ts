/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * No special headers needed.
   *
   * We no longer use the StackBlitz SDK for embedding (no WebContainers).
   * The demo previews run entirely in-browser via Babel + React, and the
   * "Open in StackBlitz" button uses sdk.openProject() which opens a new tab
   * without requiring cross-origin isolation headers on this page.
   */
};

module.exports = nextConfig;
