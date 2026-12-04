# VELMORA — فروشگاه مد و سبک زندگی

[![Deploy VELMORA to GitHub Pages](https://github.com/bahadran-fullstack/velmora-website/actions/workflows/deploy.yml/badge.svg)](https://github.com/bahadran-fullstack/velmora-website/actions/workflows/deploy.yml)

وب‌سایت نمایشی فرانت‌اند برای برند فرضی **VELMORA (وِلمورا)** — یک فروشگاه اینترنتی کامل، واکنش‌گرا و کاملاً استاتیک.

> این پروژه یک **نسخه نمایشی (Demo)** است: هیچ بک‌اند، دیتابیس یا درگاه پرداخت واقعی ندارد. سبد خرید و علاقه‌مندی‌ها فقط در مرورگر (localStorage) نگه‌داری می‌شوند.

## فناوری

- HTML5 + CSS3 + JavaScript خالص (بدون هیچ وابستگی و بدون مرحله build)
- راست‌به‌چپ (RTL) و فارسی
- فونت‌ها: [وزیرمتن](https://github.com/rastikerdar/vazirmatn) و Cormorant Garamond (هر دو با مجوز OFL)
- تصاویر: تولیدشده با هوش مصنوعی، فرمت WebP

## ساختار پروژه

```
├── index.html              صفحه اصلی (اسلایدر، دسته‌ها، تازه‌ها، پرفروش‌ها، خبرنامه)
├── shop.html               فروشگاه با فیلتر دسته/قیمت و مرتب‌سازی
├── product-*.html          ۱۲ صفحه محصول
├── cart.html               سبد خرید (نمایشی)
├── wishlist.html           علاقه‌مندی‌ها
├── about.html              داستان برند
├── contact.html            تماس و فرم پیام
├── css/                    استایل‌ها (base + pages)
├── js/data.js              داده محصولات (منبع یگانه)
├── js/app.js               منطق سایت: منو، جستجو، اسلایدر، سبد، فیلتر
├── images/                 تصاویر WebP + favicon
└── fonts/                  وزیرمتن و Cormorant (woff2)
```

## اجرای محلی

هیچ نصبی لازم نیست؛ کافی است یک سرور استاتیک بالا بیاورید:

```bash
# یکی از دو روش:
python -m http.server 8080
npx serve .
```

سپس در مرورگر باز کنید: `http://localhost:8080`

(باز کردن مستقیم `index.html` هم معمولاً کار می‌کند، اما اجرای سرور محلی توصیه می‌شود.)

## انتشار در GitHub Pages

انتشار به‌صورت خودکار با GitHub Actions انجام می‌شود (`.github/workflows/deploy.yml`):

- هر push به شاخه `main` سایت را دوباره منتشر می‌کند؛ وضعیت انتشار در تب **Actions → Deploy VELMORA to GitHub Pages** دیده می‌شود.
- آدرس سایت: **https://bahadran-fullstack.github.io/velmora-website/**
- انتشار دستی: از تب Actions، اجرای دستی Workflow با گزینه **Run workflow**.

> فایل `.nojekyll` در ریشه پروژه قرار دارد تا GitHub Pages بدون پردازش Jekyll، همه فایل‌ها را همان‌طور که هستند سرو کند. همه مسیرهای سایت نسبی‌اند و زیر پوشه پروژه (`/velmora-website/`) بدون هیچ تغییری کار می‌کنند.

## سفارشی‌سازی داده‌ها

- **محصولات:** فایل `js/data.js` آرایه `products` را نگه می‌دارد؛ عنوان، قیمت، تصویر و مشخصات هر کالا همین‌جا ویرایش می‌شود. کارت‌های فروشگاه، جستجو، سبد و علاقه‌مندی از همین داده ساخته می‌شوند.
- **صفحه محصول:** هر فایل `product-*.html` به‌صورت استاتیک تولید شده است؛ برای تغییر محتوای آن‌ها همین ساختار را کپی/ویرایش کنید یا با ابزار دلخواه بازتولید کنید.
- **رنگ و تایپوگرافی:** متغیرهای پالت در ابتدای `css/base.css` (بخش `:root`) تعریف شده‌اند.

## مجوزها

- کد پروژه: استفاده آزاد.
- فونت وزیرمتن و Cormorant Garamond: مجوز SIL Open Font License — متن مجوز در فایل `fonts/LICENSE-OFL.txt`.
- تصاویر: تولیدشده با هوش مصنوعی برای همین پروژه؛ بدون محتوای متعلق به برند یا سایت دیگری.
