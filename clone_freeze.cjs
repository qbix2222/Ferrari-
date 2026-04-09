const { chromium } = require('playwright-extra');
const stealthPlugin = require('puppeteer-extra-plugin-stealth');
const fs = require('fs-extra');
const path = require('path');
const { URL } = require('url');

const stealth = stealthPlugin();
chromium.use(stealth);

(async () => {
    // Точки входа для обеих языковых версий
    const START_URL_EN = 'https://www.ferrariworldabudhabi.com/en/';
    const START_URL_AR = 'https://www.ferrariworldabudhabi.com/ar/';
    
    const BASE_DOMAIN = 'www.ferrariworldabudhabi.com';
    const PROJECT_DIR = path.join(__dirname, 'ferrari_frozen_mirror');
    const MAX_PAGES = 1500; // Тотальное сканирование
    
    // В режиме паука мы очищаем директорию только если это не режим "verify"
    const isVerify = process.argv.includes('--verify-only');
    const limit = isVerify ? 5 : MAX_PAGES;

    if (!isVerify) {
        console.log('🧹 Очищаю предыдущее зеркало...');
        await fs.emptyDir(PROJECT_DIR);
    }

    console.log(`🚀 Запуск "Тотального Арабско-Английского Паука" (Лимит: ${limit} страниц)...`);
    const browser = await chromium.launch({ headless: true });
    
    const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    });

    const page = await context.newPage();
    const visited = new Set();
    const queue = [START_URL_EN, START_URL_AR]; // Заряжаем обе ветки

    // Функция сохранения ассетов
    async function saveAsset(url, buffer, contentType) {
        try {
            const u = new URL(url);
            let p = u.pathname;
            const cleanPath = p.split('?')[0];

            let filePath;
            if (u.hostname === BASE_DOMAIN) {
                // Если путь без расширения, то ассет не переопределяем (HTML сохраним позже сами)
                if (!path.extname(cleanPath)) return;
                filePath = path.join(PROJECT_DIR, cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath);
            } else {
                filePath = path.join(PROJECT_DIR, '_cdn', u.hostname, cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath);
            }

            if (!path.extname(filePath)) return;

            await fs.ensureDir(path.dirname(filePath));
            await fs.writeFile(filePath, buffer);
        } catch (e) {}
    }

    // Обработчик сетевого трафика (картинки, стили, шрифты)
    page.on('requestfinished', async (req) => {
        try {
            const res = await req.response();
            // Игнорируем логи, аналитику и динамические запросы B2C/Coveo, 
            // так как мы вырежем React, и эти ручки больше никогда не будут дергаться.
            const urlStr = req.url();
            if (
                urlStr.includes('google-analytics') || 
                urlStr.includes('facebook.com') || 
                urlStr.includes('apis.farahexperiences') ||
                urlStr.includes('cloudflareinsights')
            ) return;

            if (res && res.status() >= 200 && res.status() < 400) {
                const buffer = await res.body();
                const contentType = res.headers()['content-type'] || '';
                await saveAsset(req.url(), buffer, contentType);
            }
        } catch (e) {}
    });

    await page.route('**/*', route => route.continue());

    try {
        while (queue.length > 0 && visited.size < limit) {
            let currentUrl = queue.shift();

            // Нормализация URL
            currentUrl = currentUrl.split('#')[0]; 
            if (currentUrl.endsWith('/')) {
                currentUrl = currentUrl.slice(0, -1);
            }

            // Добавляем / в конце для консистентности, если нет расширения
            const parsedCurrent = new URL(currentUrl);
            let targetUrlForGoTo = currentUrl;
            if (!path.extname(parsedCurrent.pathname)) {
                targetUrlForGoTo += '/';
            }

            if (visited.has(targetUrlForGoTo)) continue;
            visited.add(targetUrlForGoTo);

            console.log(`\n🔗 [${visited.size}/${limit}] Обработка: ${targetUrlForGoTo}`);
            
            try {
                await page.goto(targetUrlForGoTo, { waitUntil: 'networkidle', timeout: 60000 });
            } catch (err) {
                console.log(`⚠️ Ошибка загрузки (таймаут/редирект), пропускаем... ${err.message}`);
                continue;
            }

            // Находим все новые внутренние ссылки на сайте
            const newLinks = await page.evaluate((baseDomain) => {
                const links = [];
                document.querySelectorAll('a').forEach(a => {
                    let href = a.href;
                    // Собираем ссылки из веток /en и /ar
                    if (href && (href.startsWith(`https://${baseDomain}/en`) || href.startsWith(`https://${baseDomain}/ar`))) {
                         links.push(href);
                    }
                });
                return links;
            }, BASE_DOMAIN);

            // Добавляем в очередь новые уникальные ссылки
            newLinks.forEach(link => {
                let cleanLink = link.split('#')[0];
                if (cleanLink.endsWith('/')) cleanLink = cleanLink.slice(0, -1);
                if (!path.extname(cleanLink) && !cleanLink.endsWith('/')) cleanLink += '/';
                
                // Фильтруем скачивания .pdf и пропускаем уже посещенные
                if (!cleanLink.includes('.pdf') && !visited.has(cleanLink) && !queue.includes(cleanLink)) {
                    // Очередь не должна быть бесконечно забита дублями
                    queue.push(cleanLink);
                }
            });

            // 1. Полный скролл, чтобы сработал lazy-load абсолютно всех карточек
            await page.evaluate(async () => {
                await new Promise(r => {
                    let h = 0;
                    let t = setInterval(() => {
                        window.scrollBy(0, 1500); 
                        h += 1500;
                        if (h >= document.body.scrollHeight) { clearInterval(t); r(); }
                    }, 50); 
                });
            });

            // Триггер hover (для дропдаун меню, чтобы они отрендерились в DOM)
            const elements = await page.$$('a.c-nav__link');
            for (let i = 0; i < Math.min(elements.length, 10); i++) {
                try { await elements[i].hover(); await page.waitForTimeout(20); } catch (e) {}
            }

            await page.evaluate(() => window.scrollTo(0, 0));
            // Даем время закончить рендеры React'а
            await page.waitForTimeout(2000); 

            // Замораживаем страницу (Отключаем React runtime)
            let html = await page.evaluate(() => {
                const scripts = document.querySelectorAll('script');
                scripts.forEach(s => s.remove());
                
                const imgs = document.querySelectorAll('img');
                imgs.forEach(img => {
                    if (img.hasAttribute('data-src')) {
                        img.src = img.getAttribute('data-src');
                    }
                });

                const noscripts = document.querySelectorAll('noscript');
                noscripts.forEach(n => n.remove());

                return document.documentElement.outerHTML;
            });
            
                // --- ТРАНСФОРМАЦИЯ: Скидки и Баннеры ---
                const transformHTML = (rawHtml, url) => {
                    let processed = rawHtml;
                    const isAr = url.includes('/ar/');
                    
                    // 1. Скидка 50% (Пропускаем HTML-теги, чтобы не ломать аттрибуты типа aria-label)
                    // Регулярное выражение для поиска цен, игнорируя "Save" или "وفر" (экономия)
                    const tagOrPriceRegex = /(<[^>]+>)|((?:Save\s*(?:up\s*to)?\s*|وفر\s*(?:حتى\s*)?)?AED\s*(\d{1,3}(,\d{3})*))/gi;
                    
                    processed = processed.replace(tagOrPriceRegex, (match, tag, fullPrice, priceStr) => {
                        if (tag) return tag; // Возвращаем тег без изменений
                        
                        // Если в начале есть "Save" или "وفر", возвращаем как есть
                        if (fullPrice.toLowerCase().includes('save') || fullPrice.includes('وفر')) {
                            return fullPrice;
                        }

                        const rawValue = parseInt(priceStr.replace(/,/g, ''), 10);
                        if (isNaN(rawValue)) return fullPrice;
                        
                        const newValue = Math.round(rawValue / 2);
                        const newValStr = newValue.toLocaleString();

                        // Стиль: Старая - серая перечеркнутая, Новая - жирная черная
                        const oldStyle = 'text-decoration: line-through; color: #888; font-size: 0.9em; margin-right: 5px;';
                        const newStyle = 'color: #000; font-weight: bold; font-size: 1.05em;';

                        // Если мы внутри атрибута (случайно попали, хотя tagRegex должен ловить), не используем теги
                        // Но tagRegex ловит <...>, так что тут мы в текстовом узле.
                        return `<span style="${oldStyle}">AED ${priceStr}</span> <strong style="${newStyle}">AED ${newValStr}</strong>`;
                    });

                    // 2. Инъекция баннера
                    const bannerHTML = isAr 
                        ? `<div id="promo-banner" style="background: #e31e24; color: #fff; text-align: center; padding: 12px; font-weight: bold; position: sticky; top: 0; z-index: 9999; font-size: 20px; direction: rtl; box-shadow: 0 2px 10px rgba(0,0,0,0.2);">🔥 خصم 50%! متبقي 3 أيام только</div>`
                        : `<div id="promo-banner" style="background: #e31e24; color: #fff; text-align: center; padding: 12px; font-weight: bold; position: sticky; top: 0; z-index: 9999; font-size: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.2);">🔥 50% OFF! ONLY 3 DAYS LEFT!</div>`;
                    
                    if (processed.includes('<body')) {
                        processed = processed.replace(/<body[^>]*>/, (m) => `${m}\n${bannerHTML}`);
                    }

                    // 3. Инъекция фикс-скрипта (всегда)
                    if (!processed.includes('src="/vanilla_fix.js"')) {
                        processed = processed.replace('</body>', '<script src="/vanilla_fix.js"></script>\n</body>');
                    }
                    
                    return processed;
                };

            const transformedHtml = transformHTML(html, targetUrlForGoTo);
            
            await fs.ensureDir(path.dirname(fullFilePath));
            await fs.writeFile(fullFilePath, transformedHtml);
            
            // Если это главный /en/ или /ar/, также сохраним дубль в корень 
            if (targetUrlForGoTo === 'https://www.ferrariworldabudhabi.com/en/') {
                await fs.writeFile(path.join(PROJECT_DIR, 'index.html'), transformedHtml);
            }
        } // конец while

        console.log(`\n======================================================`);
        console.log(`✅ ЗАМОРОЖЕННЫЙ ПАУК ЗАВЕРШИЛ РАБОТУ!`);
        console.log(`✅ Идеально склонировано ${visited.size} уникальных страниц.`);
        console.log(`✅ Охвачены ветки /en/ и /ar/.`);
        console.log(`======================================================\n`);
        console.log(`🚀 Запуск сервера: cd ferrari_frozen_mirror && npx serve . -p 8080`);

    } catch (err) {
        console.error('❌ Критическая ошибка скрипта:', err.message);
    } finally {
        await browser.close();
    }
})();
