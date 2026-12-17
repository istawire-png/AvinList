// پل ارتباطی آوین با قابلیت‌های بومی اندروید (Capacitor)
(function () {
  function P() {
    const base = (window.Capacitor && window.Capacitor.Plugins) || {};
    // افزونه‌ی بومی را در صورت نبودن در Plugins، صریحاً ثبت می‌کنیم.
    if (!base.AvinGallery && window.Capacitor && typeof window.Capacitor.registerPlugin === 'function') {
      try { base.AvinGallery = window.Capacitor.registerPlugin('AvinGallery'); } catch (e) {}
    }
    return base;
  }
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
      let result;
      try {
        result = await gallery.saveImage({ data: base64, filename: filename || 'avin-image.png' });
      } catch (err) {
        const m = (err && (err.message || err.errorMessage)) || String(err);
        throw new Error(/not implemented|UNIMPLEMENTED/i.test(m) ? 'افزونه گالری در APK ثبت نشده؛ Build را با workflow جدید دوباره اجرا کنید.' : m);
      }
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
