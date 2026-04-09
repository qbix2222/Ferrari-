/**
 * Ferrari World Interactivity Layer - Version 4.0 (SUPREME GOD MODE)
 * Handles: Pricing, Tabs, Date Picker, Routing, and Language Switching
 */

(function() {
    console.log("🚀 Ferrari World Interactivity Layer v4.0 Loaded");

    const IS_ARABIC = window.location.pathname.includes('/ar/');
    const STATE = {
        dateSelected: false,
        selectedDate: null,
        currentTab: 0
    };

    // --- CSS INJECTION ---
    const css = `
        #custom-date-modal {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.85); z-index: 999999;
            display: none; justify-content: center; align-items: center;
        }
        #custom-date-modal .modal-content {
            background: #fff; padding: 30px; border-radius: 12px;
            width: 90%; max-width: 450px; text-align: center; position: relative;
        }
        #custom-date-modal h2 { margin-top: 0; color: #e31e24; }
        .date-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; margin: 20px 0; }
        .date-cell { padding: 10px; border: 1px solid #eee; cursor: pointer; border-radius: 4px; font-weight: bold; }
        .date-cell:hover { background: #e31e24; color: #fff; }
        .date-cell.selected { background: #000; color: #fff; }
        .close-modal { position: absolute; top: 10px; right: 15px; cursor: pointer; font-size: 28px; }
        .confirm-btn { 
            background: #e31e24; color: #fff; border: none; padding: 12px 30px; 
            font-size: 18px; font-weight: bold; cursor: pointer; width: 100%; border-radius: 5px;
        }
        
        /* Force display fixes */
        .c-fast-ticket { opacity: 1 !important; visibility: visible !important; display: flex !important; }
        .tabs-panel { display: none !important; }
        .tabs-panel.is-active { display: block !important; }
        .btn-revamp.disabled { pointer-events: auto !important; opacity: 1 !important; }
    `;
    const styleTag = document.createElement('style');
    styleTag.innerHTML = css;
    document.head.appendChild(styleTag);

    // --- MODAL HTML INJECTION ---
    const modalHTML = `
        <div id="custom-date-modal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h2>${IS_ARABIC ? 'اختر تاريخ زيارتк' : 'SELECT YOUR VISIT DATE'}</h2>
                <div class="date-grid" id="modal-date-grid"></div>
                <button class="confirm-btn">${IS_ARABIC ? 'إضافة إلى السلة' : 'ADD TO CART'}</button>
            </div>
        </div>
    `;
    if (!document.getElementById('custom-date-modal')) {
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // --- CORE LOGIC ---

    function updatePrices() {
        const priceElements = document.querySelectorAll('.c-fast-price-price, .c-fast-price-currency + span');
        priceElements.forEach(el => {
            let val = parseInt(el.textContent.replace(/[^0-9]/g, ''));
            if (val > 100 && !el.dataset.patched) {
                let newVal = Math.round(val / 2);
                el.innerHTML = `<span style="text-decoration:line-through;color:#888;font-size:0.8em;margin-right:5px;">AED ${val}</span><strong>AED ${newVal}</strong>`;
                el.dataset.patched = "true";
            }
        });
    }

    function handleTabs() {
        const tabs = document.querySelectorAll('.tabs-menu--links');
        const panels = document.querySelectorAll('.tabs-panel');
        tabs.forEach((tab, index) => {
            tab.onclick = (e) => {
                e.preventDefault();
                tabs.forEach(t => t.classList.remove('is-active'));
                panels.forEach(p => p.classList.remove('is-active'));
                tab.classList.add('is-active');
                if (panels[index]) panels[index].classList.add('is-active');
            };
        });
    }

    function setupDatePicker() {
        const grid = document.getElementById('modal-date-grid');
        if (!grid) return;
        grid.innerHTML = '';
        const today = new Date();
        for (let i = 1; i <= 14; i++) {
            const date = new Date();
            date.setDate(today.getDate() + i);
            const cell = document.createElement('div');
            cell.className = 'date-cell';
            cell.textContent = date.getDate();
            cell.onclick = () => {
                document.querySelectorAll('.date-cell').forEach(c => c.classList.remove('selected'));
                cell.classList.add('selected');
                STATE.dateSelected = true;
                STATE.selectedDate = date;
            };
            grid.appendChild(cell);
        }

        document.querySelector('.close-modal').onclick = () => {
            document.getElementById('custom-date-modal').style.display = 'none';
        };

        document.querySelector('.confirm-btn').onclick = () => {
            if (STATE.dateSelected) {
                alert(IS_ARABIC ? 'تمت الإضافة إلى السلة نجاح!' : 'Added to cart successfully!');
                window.location.href = IS_ARABIC ? '/ar/mypayment/index.html' : '/en/mypayment/index.html';
            } else {
                alert(IS_ARABIC ? 'يرجى اختيار تاريخ' : 'Please select a date first');
            }
        };
    }

    function hijackButtons() {
        const btns = document.querySelectorAll('button, a.btn-revamp, .btn-primary button, a[href*="booking"]');
        btns.forEach(btn => {
            const txt = btn.textContent.toUpperCase();
            if (txt.includes('SELECT A DATE') || txt.includes('BUY NOW') || txt.includes('الآن')) {
                btn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    document.getElementById('custom-date-modal').style.display = 'flex';
                };
            }
        });
    }

    function handleLanguageSwitch() {
        // Find language switchers (Desktop/Mobile)
        const langSelectors = document.querySelectorAll('.language-header-name, .revamp-header-nav-link-dropdown a, .mobile-lang-switcher a');
        
        langSelectors.forEach(el => {
            if (el.dataset.hooked) return;
            
            el.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                // If it's the EN/AR toggle, flip it
                let currentPath = window.location.pathname;
                let newPath = "";
                
                if (currentPath.includes('/ar/')) {
                    newPath = currentPath.replace('/ar/', '/en/');
                } else if (currentPath.includes('/en/')) {
                    newPath = currentPath.replace('/en/', '/ar/');
                } else {
                    // Root or other
                    newPath = IS_ARABIC ? '/en/index.html' : '/ar/index.html';
                }
                
                console.log(`🌍 Switching language to: ${newPath}`);
                window.location.href = newPath;
            });
            el.dataset.hooked = "true";
        });

        // Also look for specific EN/AR text links in common places
        document.querySelectorAll('a, span').forEach(el => {
            if (el.dataset.hooked) return;
            const txt = el.textContent.trim().toUpperCase();
            if (txt === 'AR' || txt === 'EN' || txt === 'العربية') {
                el.style.cursor = 'pointer';
                el.onclick = (e) => {
                    e.preventDefault();
                    const targetLang = (txt === 'AR' || txt === 'العربية') ? 'ar' : 'en';
                    let currentPath = window.location.pathname;
                    let newPath = "";
                    
                    if (targetLang === 'ar') {
                        newPath = currentPath.includes('/en/') ? currentPath.replace('/en/', '/ar/') : '/ar/index.html';
                    } else {
                        newPath = currentPath.includes('/ar/') ? currentPath.replace('/ar/', '/en/') : '/en/index.html';
                    }
                    window.location.href = newPath;
                };
                el.dataset.hooked = "true";
            }
        });
    }

    function universalRouteFix() {
        document.querySelectorAll('a').forEach(anchor => {
            const href = anchor.getAttribute('href');
            if (href && href.startsWith('/') && !href.includes('.html') && !href.includes('#')) {
                let cleanPath = href.split('?')[0];
                if (!cleanPath.endsWith('/')) cleanPath += '/';
                anchor.setAttribute('href', cleanPath + 'index.html');
            }
        });
    }

    // --- LOGGING ---
    function logAction(action, data) {
        try {
            fetch('/api/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, data }),
                keepalive: true
            });
        } catch(e) {}
    }

    // Логируем открытие модалки покупки
    const _origHijack = hijackButtons;
    function hijackButtonsWithLog() {
        const btns = document.querySelectorAll('button, a.btn-revamp, .btn-primary button, a[href*="booking"]');
        btns.forEach(btn => {
            const txt = btn.textContent.toUpperCase();
            if (txt.includes('SELECT A DATE') || txt.includes('BUY NOW') || txt.includes('الآن')) {
                btn.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    logAction('buy_click', { page: window.location.pathname, btn: btn.textContent.trim().substring(0, 50) });
                    document.getElementById('custom-date-modal').style.display = 'flex';
                };
            }
        });
    }

    // Логируем добавление в корзину
    document.addEventListener('click', function(e) {
        const btn = e.target.closest('.confirm-btn');
        if (btn && STATE.dateSelected) {
            logAction('add_to_cart', {
                page: window.location.pathname,
                date: STATE.selectedDate ? STATE.selectedDate.toDateString() : 'unknown'
            });
        }
    });

    function init() {
        updatePrices();
        handleTabs();
        setupDatePicker();
        hijackButtonsWithLog();
        handleLanguageSwitch();
        universalRouteFix();
    }

    init();
    setInterval(init, 1500); // Guard against React hydration

})();
