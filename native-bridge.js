// پل ارتباطی آوین با قابلیت‌های بومی اندروید (Capacitor)
(function () {
  function P() { return (window.Capacitor && window.Capacitor.Plugins) || {}; }
  if (!window.Capacitor || !(window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return;

  async function writeCache(base64, name) {
    const fs = P().Filesystem;
    if (!fs || typeof fs.writeFile !== 'function') throw new Error('ذخیره‌ساز فایل اندروید در دسترس نیست.');
    const r = await fs.writeFile({ path: 'avin/' + name, data: base64, directory: 'CACHE', recursive: true });
    return r.uri;
  }

  window.AvinApp = {
    // ذخیره مستقیم در گالری (Pictures/Avin). در صورت خطا، منوی اشتراک‌گذاری باز نمی‌شود.
    async saveImageToGallery(base64, filename) {
      const gallery = P().AvinGallery;
      if (!gallery || typeof gallery.saveImage !== 'function') {
        throw new Error('افزونه ذخیره گالری در این APK نیست؛ APK را دوباره بسازید.');
      }
      const result = await gallery.saveImage({ data: base64, filename: filename || 'avin-image.png' });
      if (!result || result.success !== true) throw new Error('ذخیره تصویر در گالری تأیید نشد.');
      return true;
    },

    // اشتراک‌گذاری تصویر یا PDF؛ پسوند هر فایل حفظ می‌شود.
    async shareFiles(json, title) {
      const items = JSON.parse(json);
      if (!Array.isArray(items) || !items.length) throw new Error('فایلی برای ارسال وجود ندارد.');
      const share = P().Share;
      if (!share || typeof share.share !== 'function') throw new Error('امکان اشتراک‌گذاری اندروید در دسترس نیست.');
      const uris = [];
      for (const it of items) {
        if (!it || !it.base64 || !it.name) throw new Error('اطلاعات یکی از فایل‌ها ناقص است.');
        uris.push(await writeCache(it.base64, it.name));
      }
      await share.share({ title: title || 'آوین', files: uris, dialogTitle: title || 'ارسال فایل' });
      return true;
    },

    // خروج کامل از برنامه (با دو بار زدن دکمه برگشت گوشی در صفحه اصلی)
    exitApp() {
      const g = P().AvinGallery;
      if (g && typeof g.exitApp === 'function') return g.exitApp();
      const app = P().App;
      if (app && typeof app.exitApp === 'function') return app.exitApp();
    }
  };
})();
