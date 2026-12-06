type Locale = 'en' | 'zh';

const LANGUAGE_KEY = 'melonbuild-language';
let saveQueue = Promise.resolve();

figma.showUI(__html__, { width: 400, height: 560, themeColors: false });

figma.ui.onmessage = async (message: unknown) => {
  if (!message || typeof message !== 'object') return;
  const request = message as { type?: unknown; locale?: unknown };
  if (request.type === 'load-language') {
    let locale: Locale = 'en';
    try {
      const saved: unknown = await figma.clientStorage.getAsync(LANGUAGE_KEY);
      if (saved === 'en' || saved === 'zh') locale = saved;
    } catch {
      // Storage is optional; the interface remains usable in English.
    }
    figma.ui.postMessage({ type: 'language-preference', locale });
  } else if (request.type === 'save-language' && (request.locale === 'en' || request.locale === 'zh')) {
    const locale = request.locale;
    // Serialize writes so rapid toggles retain the user's final selection.
    saveQueue = saveQueue
      .then(() => figma.clientStorage.setAsync(LANGUAGE_KEY, locale))
      .catch(() => {});
    await saveQueue;
  }
};
