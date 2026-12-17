// Bridge بین کد HTML آوین و قابلیت‌های بومی اندروید (Capacitor)
(function () {
  function P() { return (window.Capacitor && window.Capacitor.Plugins) || {}; }
  if (!window.Capacitor || !(window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return;

  async function writeCache(base64, name) {
    const r = await P().Filesystem.writeFile({ path: 'avin/' + name, data: base64, directory: 'CACHE', recursive: true });
    return r.uri;
  }

  window.AvinApp = {
    // ذخیره مستقیم در گالری؛ در صورت خطا هرگز منوی اشتراک‌گذاری باز نمی‌شود.
    async saveImageToGallery(base64, filename) {
      const gallery = P().AvinGallery;
      if (!gallery || typeof gallery.saveImage !== 'function') {
        throw new Error('gallery-plugin-unavailable');
      }
      const result = await gallery.saveImage({ data: base64, filename: filename, mimeType: 'image/png' });
      if (!result || result.success !== true) throw new Error('native-gallery-save-failed');
      return true;
    },

    // مسیر ارسال مستقل از ذخیره در گالری باقی می‌ماند.
    async shareFiles(json, title) {
      const items = JSON.parse(json);
      if (!Array.isArray(items) || !items.length) throw new Error('تصویری برای ارسال وجود ندارد.');
      const uris = [];
      for (const it of items) {
        if (!it || !it.base64 || !it.name) throw new Error('اطلاعات یکی از تصاویر ناقص است.');
        uris.push(await writeCache(it.base64, it.name));
      }
      await P().Share.share({
        title: title || 'لیست قیمت آوین',
        files: uris,
        dialogTitle: title || 'ارسال تصویر'
      });
      return true;
    }
  };
})();
