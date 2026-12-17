// Bridge بین کد HTML آوین و قابلیت‌های بومی اندروید (Capacitor)
(function () {
  function P() { return (window.Capacitor && window.Capacitor.Plugins) || {}; }
  if (!window.Capacitor || !(window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return;

  async function writeCache(base64, name) {
    const r = await P().Filesystem.writeFile({ path: 'avin/' + name, data: base64, directory: 'CACHE', recursive: true });
    return r.uri;
  }
  window.AvinApp = {
    // ذخیره تصویر: اول در پوشه Documents/Avin، اگر نشد منوی اشتراک‌گذاری (ذخیره در گالری/فایل‌ها)
    async saveImageToGallery(base64, filename) {
      try {
        await P().Filesystem.writeFile({ path: 'Avin/' + filename, data: base64, directory: 'DOCUMENTS', recursive: true });
        return true;
      } catch (e) {
        const uri = await writeCache(base64, filename);
        await P().Share.share({ title: 'ذخیره تصویر', files: [uri], dialogTitle: 'ذخیره تصویر' });
        return true;
      }
    },
    // ارسال تصاویر با MIME واقعی؛ اصلاح نوع کلی اشتراک‌گذاری چند تصویر در مرحله ساخت APK انجام می‌شود.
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
