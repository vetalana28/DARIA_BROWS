function isElementInViewport(el) {
    const rect = el.getBoundingClientRect();
    return (
        rect.top < window.innerHeight - 100 && // элемент появился снизу
        rect.bottom > 0
    );
}

function handleScrollAnimation() {
    const elements = document.querySelectorAll('.scroll-animate');
    elements.forEach(el => {
        if (isElementInViewport(el)) {
            el.classList.add('visible');
        }
    });
}

window.addEventListener('load', handleScrollAnimation);
window.addEventListener('scroll', handleScrollAnimation);


// ===== МОБИЛЬНЫЙ СЛАЙДЕР С СВАЙПОМ =====
(function () {
    const slider = document.getElementById('mobileSlider');
    if (!slider) return;

    const slides = slider.querySelectorAll('.mobile-slide');
    const dotsContainer = document.getElementById('mobileDots');
    let currentIndex = 0;
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    let isSwiping = false;

    slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'mobile-dot' + (index === 0 ? ' active' : '');
        dot.setAttribute('data-index', index);
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.mobile-dot');

    function goToSlide(index) {
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;

        currentIndex = index;
        slider.style.transform = `translateX(-${currentIndex * 100}%)`;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    // Touch события для свайпа
    slider.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        isSwiping = false;
        slider.style.transition = 'none';
    }, { passive: true });

    slider.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        currentX = e.touches[0].clientX;
        const diff = currentX - startX;

        if (Math.abs(diff) > 5) {
            isSwiping = true;
            e.preventDefault();
        }

        const offset = -currentIndex * 100 + (diff / slider.offsetWidth) * 100;
        slider.style.transform = `translateX(${offset}%)`;
    }, { passive: false });

    slider.addEventListener('touchend', (e) => {
        if (!isDragging) return;
        isDragging = false;
        slider.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

        if (isSwiping) {
            const diff = currentX - startX;
            const threshold = 50;

            if (diff < -threshold) {
                goToSlide(currentIndex + 1);
            } else if (diff > threshold) {
                goToSlide(currentIndex - 1);
            } else {
                goToSlide(currentIndex);
            }
        }

        isSwiping = false;
    }, { passive: true });

    let mouseStartX = 0;
    let mouseCurrentX = 0;
    let isMouseDown = false;

    slider.addEventListener('mousedown', (e) => {
        if (window.innerWidth > 768) return;
        mouseStartX = e.clientX;
        isMouseDown = true;
        slider.style.transition = 'none';
        slider.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
        if (!isMouseDown || window.innerWidth > 768) return;
        mouseCurrentX = e.clientX;
        const diff = mouseCurrentX - mouseStartX;
        const offset = -currentIndex * 100 + (diff / slider.offsetWidth) * 100;
        slider.style.transform = `translateX(${offset}%)`;
    });

    document.addEventListener('mouseup', (e) => {
        if (!isMouseDown || window.innerWidth > 768) return;
        isMouseDown = false;
        slider.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        slider.style.cursor = 'grab';

        const diff = mouseCurrentX - mouseStartX;
        if (diff < -50) {
            goToSlide(currentIndex + 1);
        } else if (diff > 50) {
            goToSlide(currentIndex - 1);
        } else {
            goToSlide(currentIndex);
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            slider.style.transform = 'none';
        } else {
            goToSlide(currentIndex);
        }
    });

    window.goToMobileSlide = goToSlide;
})();


// ===== МОБИЛЬНЫЙ СЛАЙДЕР УСЛУГ =====
(function () {
    const slider = document.getElementById('mobilePriceSlider');
    if (!slider) return;

    const slides = slider.querySelectorAll('.mobile-price-slide');
    const dotsContainer = document.getElementById('mobilePriceDots');
    let currentIndex = 0;
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    let isSwiping = false;
    let slideWidthPercent = 65; // ширина слайда в %

    // Создаем точки
    slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'mobile-price-dot' + (index === 0 ? ' active' : '');
        dot.setAttribute('data-index', index);
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.mobile-price-dot');

    // Вычисляем реальную ширину слайда в процентах с учетом gap
    function getActualSlideWidth() {
        const containerWidth = slider.parentElement.offsetWidth;
        const slideWidth = slides[0]?.offsetWidth || 0;
        if (containerWidth > 0 && slideWidth > 0) {
            return (slideWidth / containerWidth) * 100;
        }
        return slideWidthPercent;
    }

    function goToSlide(index) {
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;

        currentIndex = index;
        const actualWidth = getActualSlideWidth();
        slider.style.transform = `translateX(-${currentIndex * actualWidth}%)`;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    // Обновляем при ресайзе
    function updateSlider() {
        if (window.innerWidth <= 768) {
            goToSlide(currentIndex);
        } else {
            slider.style.transform = 'none';
        }
    }

    // Touch события
    slider.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        isSwiping = false;
        slider.style.transition = 'none';
    }, { passive: true });

    slider.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        currentX = e.touches[0].clientX;
        const diff = currentX - startX;

        if (Math.abs(diff) > 5) {
            isSwiping = true;
            e.preventDefault();
        }

        const actualWidth = getActualSlideWidth();
        const offset = -currentIndex * actualWidth + (diff / slider.offsetWidth) * 100;
        slider.style.transform = `translateX(${offset}%)`;
    }, { passive: false });

    slider.addEventListener('touchend', () => {
        if (!isDragging) return;
        isDragging = false;
        slider.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

        if (isSwiping) {
            const diff = currentX - startX;
            const threshold = 20; // уменьшенный порог

            if (diff < -threshold) {
                goToSlide(currentIndex + 1);
            } else if (diff > threshold) {
                goToSlide(currentIndex - 1);
            } else {
                goToSlide(currentIndex);
            }
        }
        isSwiping = false;
    }, { passive: true });

    // Поддержка мыши
    let mouseStartX = 0;
    let mouseCurrentX = 0;
    let isMouseDown = false;

    slider.addEventListener('mousedown', (e) => {
        if (window.innerWidth > 768) return;
        mouseStartX = e.clientX;
        isMouseDown = true;
        slider.style.transition = 'none';
        slider.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
        if (!isMouseDown || window.innerWidth > 768) return;
        mouseCurrentX = e.clientX;
        const diff = mouseCurrentX - mouseStartX;
        const actualWidth = getActualSlideWidth();
        const offset = -currentIndex * actualWidth + (diff / slider.offsetWidth) * 100;
        slider.style.transform = `translateX(${offset}%)`;
    });

    document.addEventListener('mouseup', () => {
        if (!isMouseDown || window.innerWidth > 768) return;
        isMouseDown = false;
        slider.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        slider.style.cursor = 'grab';

        const diff = mouseCurrentX - mouseStartX;
        if (diff < -20) {
            goToSlide(currentIndex + 1);
        } else if (diff > 20) {
            goToSlide(currentIndex - 1);
        } else {
            goToSlide(currentIndex);
        }
    });

    window.addEventListener('resize', updateSlider);

    // Инициализация
    setTimeout(() => {
        if (window.innerWidth <= 768) {
            goToSlide(0);
        }
    }, 100);

    window.goToMobilePriceSlide = goToSlide;
})();


// ===== МОДАЛЬНОЕ ОКНО ЗАПИСИ (Supabase) =====
(function () {
    const SUPABASE_URL = 'https://dgizmfahqokqufrlwpoc.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_lva1EuL7QNfFnAJ7cXhPxg_lUeJOfit';

    // Имя вашего Telegram-бота БЕЗ @, латиницей (например: daria_brows_bot)
    const TG_BOT = 'DARIA_BROWS_NK_bot';

    const TOKEN_KEY = 'dbrows_token';
    const $ = (id) => document.getElementById(id);

    const modal = $('bookingModal');
    if (!modal) return;

    // Если библиотека не загрузилась — окно всё равно открывается, а клиент увидит сообщение
    const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

    const closeBtn = $('closeModal');
    const overlay = modal.querySelector('.booking-modal__overlay');
    const monthLabel = $('calendarMonth');
    const daysGrid = $('calendarDays');
    const dateLabel = $('selectedDateLabel');
    const slotsBox = $('timeSlots');
    const submitBtn = $('submitBooking');
    const msg = $('bookingMsg');
    const myBlock = $('myBookingsBlock');
    const myList = $('myBookings');
    const serviceEl = $('bookingService');
    const nameEl = $('bookingName');
    const phoneEl = $('bookingPhone');
    const consentEl = $('bookingConsent');
    const confirmBox = $('confirmBox');
    const tgLink = $('tgLink');

    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const now = new Date();
    let year = now.getFullYear(), month = now.getMonth();
    let selectedDate = null, selectedTime = null;
    let slots = [];          // [{slot, free}] на выбранную дату
    let slotsLoading = false;
    let availDays = null;    // Set дат (YYYY-MM-DD) со свободными окнами; null = ещё не загружено

    const pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const fmtDate = (s) => new Date(s + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

    // Ключ устройства: по нему клиент видит только свои записи
    function getToken() {
        try {
            let t = localStorage.getItem(TOKEN_KEY);
            if (!/^[a-f0-9]{32}$/.test(t || '')) {
                const a = new Uint8Array(16);
                crypto.getRandomValues(a);
                t = [...a].map((x) => x.toString(16).padStart(2, '0')).join('');
                localStorage.setItem(TOKEN_KEY, t);
            }
            return t;
        } catch (e) { return ''; }
    }

    async function rpc(fn, args) {
        if (!sb) throw new Error('Не удалось подключиться к базе. Обновите страницу.');
        const { data, error } = await sb.rpc(fn, args);
        if (error) throw new Error(error.message || 'Ошибка');
        return data;
    }

    function showMsg(text, ok) {
        msg.textContent = text || '';
        msg.className = 'booking-msg' + (text ? (ok ? ' booking-msg--ok' : ' booking-msg--err') : '');
    }

    // ----- Календарь: активны только дни, на которые мастер открыла окна -----
    function renderCalendar() {
        monthLabel.textContent = `${monthNames[month]} ${year}`;
        daysGrid.innerHTML = '';
        let offset = new Date(year, month, 1).getDay() - 1;
        if (offset < 0) offset = 6;
        const days = new Date(year, month + 1, 0).getDate();
        for (let i = 0; i < offset; i++) {
            const e = document.createElement('span');
            e.className = 'calendar-day calendar-day--empty';
            daysGrid.appendChild(e);
        }
        const todayZero = new Date(); todayZero.setHours(0, 0, 0, 0);
        for (let d = 1; d <= days; d++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'calendar-day';
            btn.textContent = d;
            const cell = new Date(year, month, d);
            const noSlots = availDays && !availDays.has(iso(cell));
            if (cell < todayZero || noSlots) {
                btn.classList.add('calendar-day--disabled');
                btn.disabled = true;
            } else {
                if (cell.getTime() === todayZero.getTime()) btn.classList.add('calendar-day--today');
                if (selectedDate && cell.getTime() === selectedDate.getTime()) btn.classList.add('calendar-day--selected');
                btn.addEventListener('click', () => selectDate(cell));
            }
            daysGrid.appendChild(btn);
        }
    }

    async function loadAvailability() {
        const first = new Date(year, month, 1), last = new Date(year, month + 1, 0);
        const forMonth = `${year}-${month}`;
        try {
            const list = await rpc('get_days', { p_from: iso(first), p_to: iso(last) });
            if (forMonth !== `${year}-${month}`) return;   // клиент уже листнул дальше
            availDays = new Set(list || []);
        } catch (e) {
            availDays = null;                              // не получилось — показываем все дни
        }
        renderCalendar();
    }

    // ----- Время: показываем только открытые мастером окна -----
    function renderSlots() {
        slotsBox.innerHTML = '';
        const note = (text) => {
            const p = document.createElement('p');
            p.className = 'time-empty';
            p.textContent = text;
            slotsBox.appendChild(p);
        };
        if (!selectedDate) { note('Сначала выберите дату'); updateSubmit(); return; }
        if (slotsLoading) { note('Загружаем свободное время…'); updateSubmit(); return; }
        if (!slots.length) { note('На эту дату нет свободных окон'); updateSubmit(); return; }

        if (selectedTime && !slots.some((s) => s.slot === selectedTime && s.free)) selectedTime = null;
        slots.forEach((s) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'time-slot';
            btn.textContent = s.slot;
            btn.disabled = !s.free;
            btn.classList.toggle('time-slot--busy', !s.free);
            btn.classList.toggle('time-slot--selected', s.free && s.slot === selectedTime);
            btn.addEventListener('click', () => {
                selectedTime = s.slot;
                renderSlots();
            });
            slotsBox.appendChild(btn);
        });
        updateSubmit();
    }

    async function loadSlots() {
        slots = (await rpc('get_slots', { p_date: iso(selectedDate) })) || [];
    }

    async function selectDate(date) {
        selectedDate = date;
        selectedTime = null;
        slots = [];
        slotsLoading = true;
        showMsg('');
        dateLabel.textContent = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        renderCalendar();
        renderSlots();
        try { await loadSlots(); } catch (e) { showMsg('Не удалось загрузить свободное время', false); }
        slotsLoading = false;
        renderSlots();
    }

    function updateSubmit() {
        submitBtn.disabled = !(selectedDate && selectedTime && serviceEl.value
            && nameEl.value.trim().length >= 2 && phoneEl.value.replace(/\D/g, '').length >= 10
            && consentEl.checked);
    }
    [serviceEl, nameEl, phoneEl, consentEl].forEach((el) => {
        el.addEventListener('input', updateSubmit);
        el.addEventListener('change', updateSubmit);
    });

    let pollTimer = null;
    const stopPoll = () => { clearInterval(pollTimer); pollTimer = null; };
    const tgUrl = (code) => `https://t.me/${TG_BOT}?start=${code}`;

    // Ждём, пока клиент подтвердит номер в Telegram
    function watchBooking(code) {
        stopPoll();
        tgLink.href = tgUrl(code);
        confirmBox.hidden = false;
        const until = Date.now() + 16 * 60 * 1000;
        pollTimer = setInterval(async () => {
            let st = 'pending';
            try { st = await rpc('booking_status', { p_code: code }); } catch (e) { return; }
            if (st === 'pending' && Date.now() < until) return;
            stopPoll();
            confirmBox.hidden = true;
            if (st === 'active') showMsg('Запись подтверждена! Ждём вас. Напоминание придёт в Telegram.', true);
            else showMsg('Время на подтверждение истекло, запись не сохранена. Попробуйте ещё раз.', false);
            if (selectedDate) { try { await loadSlots(); } catch (_) { } renderSlots(); }
            loadMyBookings();
            loadAvailability();
        }, 3000);
    }

    submitBtn.addEventListener('click', async () => {
        submitBtn.disabled = true;
        showMsg('');
        try {
            const code = await rpc('create_booking', {
                p_date: iso(selectedDate), p_time: selectedTime,
                p_service: serviceEl.value, p_name: nameEl.value.trim(),
                p_phone: phoneEl.value, p_token: getToken(), p_consent: consentEl.checked
            });
            selectedTime = null;
            showMsg('Время зарезервировано на 15 минут — подтвердите номер в Telegram.', true);
            watchBooking(code);
            try { await loadSlots(); } catch (_) { }
            renderSlots();
            loadMyBookings();
            loadAvailability();
        } catch (e) {
            showMsg(e.message, false);
            try { await loadSlots(); } catch (_) { }
            renderSlots();
        }
    });

    async function loadMyBookings() {
        const token = getToken();
        if (!token) { myBlock.hidden = true; return; }
        try {
            const bookings = await rpc('my_bookings', { p_token: token });
            myList.innerHTML = '';
            myBlock.hidden = !bookings || bookings.length === 0;
            (bookings || []).forEach((b) => {
                const li = document.createElement('li');
                const text = document.createElement('span');
                text.textContent = `${fmtDate(b.day)}, ${b.slot} — ${b.service}` + (b.status === 'pending' ? ' (ждёт подтверждения)' : '');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = 'Отменить';
                btn.addEventListener('click', async () => {
                    if (!confirm('Отменить запись?')) return;
                    try {
                        await rpc('cancel_booking', { p_id: b.id, p_token: token });
                        loadMyBookings();
                        loadAvailability();
                        if (selectedDate) selectDate(selectedDate);
                    } catch (e) { showMsg(e.message, false); }
                });
                li.appendChild(text);
                if (b.status === 'pending' && b.code) {
                    const a = document.createElement('a');
                    a.href = tgUrl(b.code); a.target = '_blank'; a.rel = 'noopener';
                    a.className = 'my-bookings__link'; a.textContent = 'Подтвердить в Telegram';
                    li.appendChild(a);
                }
                li.appendChild(btn);
                myList.appendChild(li);
            });
        } catch (e) { /* молча */ }
    }

    function changeMonth(delta) {
        month += delta;
        if (month < 0) { month = 11; year--; }
        if (month > 11) { month = 0; year++; }
        availDays = null;
        renderCalendar();
        loadAvailability();
    }
    $('prevMonth').addEventListener('click', () => changeMonth(-1));
    $('nextMonth').addEventListener('click', () => changeMonth(1));

    function closeModal() { modal.close(); document.body.style.overflow = ''; }
    function openModal() {
        renderCalendar();
        renderSlots();
        loadAvailability();
        loadMyBookings();
        modal.showModal();
        document.body.style.overflow = 'hidden';
    }
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);
    modal.addEventListener('cancel', (e) => { e.preventDefault(); closeModal(); });

    document.querySelectorAll('a[href="#booking"], a[href="#my-bookings"]').forEach((a) => {
        (a.closest('button') || a).addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    });
})();