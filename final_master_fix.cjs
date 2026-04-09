const fs = require('fs');
const path = require('path');

const MIRROR_DIR = '/home/faust/Documents/Fera/ferrari_frozen_mirror';

function finalTransform(filePath) {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // 1. DEEP CLEAN: Restore all prices to original format "AED 123"
    // Remove our injected spans and strongs
    content = content.replace(/<span style=\"text-decoration: line-through;[^\"]+\">AED\s*([\d,]+)<\/span>/gi, 'AED $1');
    content = content.replace(/<strong style=\"color: (?:#000|#e31e24);[^\"]+\">AED\s*([\d,]+)<\/strong>/gi, ''); // Remove the doubled half-price
    
    // Clean up any remaining artifacts like "AED 345 AED 173" -> "AED 345"
    // Actually, the above should handle most of it. 
    // Let's do a pass to fix "AED 345  AED 173" if it exists
    content = content.replace(/AED\s*([\d,]+)\s*AED\s*[\d,]+/gi, 'AED $1');

    // 2. ULTIMATE APPLY with Strict Save-up-to Protection
    const tagOrTextRegex = /(<[^>]+>)|([^<]+)/gs;
    
    const result = content.replace(tagOrTextRegex, (match, tag, text) => {
        if (tag) {
            // Inside tags (aria-labels etc): Halve price but skip "Save"
            const attrRegex = /((Save\s*(up\s*to)?\s*|وفر\s*(حتى\s*)?)?AED\s*(\d{1,3}(,\d{3})*))/gi;
            return tag.replace(attrRegex, (m, g1, g2, g3, g4, priceStr) => {
                if (g2) return m; // It's a "Save" amount, DO NOT TOUCH
                const val = parseInt(priceStr.replace(/,/g, ''), 10);
                if (isNaN(val)) return m;
                return `AED ${Math.round(val / 2).toLocaleString()}`;
            });
        } else if (text) {
            // Outside tags: Styled halving but check for preceding "Save"
            const textRegex = /((Save\s*(up\s*to)?\s*|وفر\s*(حتى\s*)?)?AED\s*(\d{1,3}(,\d{3})*))/gi;
            return text.replace(textRegex, (m, g1, g2, g3, g4, priceStr) => {
                if (g2) return m; // It's a "Save" amount, DO NOT TOUCH
                
                const val = parseInt(priceStr.replace(/,/g, ''), 10);
                if (isNaN(val)) return m;
                const newVal = Math.round(val / 2).toLocaleString();
                
                const oldStyle = 'text-decoration: line-through; color: #888; font-size: 0.9em; margin-right: 5px;';
                const newStyle = 'color: #000; font-weight: bold; font-size: 1.1em;';
                
                return `<span style="${oldStyle}">AED ${priceStr}</span> <strong style="${newStyle}">AED ${newVal}</strong>`;
            });
        }
        return match;
    });

    let finalHtml = result;
    
    // 3. Inject vanilla_fix.js
    if (!finalHtml.includes('src="/vanilla_fix.js"')) {
        finalHtml = finalHtml.replace('</body>', '<script src="/vanilla_fix.js"></script>\n</body>');
    }
    
    // 4. Inject Banner if missing
    if (filePath.includes('/en/')) {
        if (!finalHtml.includes('🔥🔥 50% OFF!')) { // Modified to avoid double injection if "50% OFF" is already there but in different tag
             const banner = '<div id="promo-banner-final" style="background:#e31e24; color:white; text-align:center; padding:10px; font-weight:bold; position:sticky; top:0; z-index:10000;">🔥🔥 50% OFF! ONLY 3 DAYS LEFT!</div>';
             finalHtml = finalHtml.replace('<body', banner + '<body');
        }
    }
    if (filePath.includes('/ar/')) {
        if (!finalHtml.includes('🔥🔥 خصм 50%!')) {
             const banner = '<div id="promo-banner-final" style="background:#e31e24; color:white; text-align:center; padding:10px; font-weight:bold; position:sticky; top:0; z-index:10000; direction:rtl;">🔥🔥 خصم 50%! متبقي 3 أيام فقط</div>';
             finalHtml = finalHtml.replace('<body', banner + '<body');
        }
    }

    fs.writeFileSync(filePath, finalHtml);
}

function walkDir(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walkDir(fullPath);
        } else if (entry.name.endsWith('.html')) {
            finalTransform(fullPath);
        }
    }
}

console.log('Hyper-Fix Pass 3: Deep Clean & Precise Apply...');
walkDir(MIRROR_DIR);
console.log('Hyper-Fix Complete.');
