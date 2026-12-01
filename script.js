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
(function() {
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
(function() {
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
    let gapPercent = 0; // gap между слайдами в % (будем вычислять)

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

// ===== Замените в script.js весь блок «МОДАЛЬНОЕ ОКНО ЗАПИСИ С КАЛЕНДАРЁМ» на этот код =====
(function () {
    const API = 'api.php';
    const TOKEN_KEY = 'dbrows_token';
    const $ = (id) => document.getElementById(id);

    const modal = $('bookingModal');
    if (!modal) return;

    const closeBtn = $('closeModal');
    const overlay = modal.querySelector('.booking-modal__overlay');
    const monthLabel = $('calendarMonth');
    const daysGrid = $('calendarDays');
    const dateLabel = $('selectedDateLabel');
    const timeSlots = [...document.querySelectorAll('.time-slot')];
    const submitBtn = $('submitBooking');
    const msg = $('bookingMsg');
    const myBlock = $('myBookingsBlock');
    const myList = $('myBookings');
    const serviceEl = $('bookingService');
    const nameEl = $('bookingName');
    const phoneEl = $('bookingPhone');

    const monthNames = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
    const now = new Date();
    let year = now.getFullYear(), month = now.getMonth();
    let selectedDate = null, selectedTime = null, busy = [];

    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } };
    const setToken = (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch (e) {} };
    const fmtDate = (s) => new Date(s + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

    async function api(action, { method = 'GET', params = {}, body } = {}) {
        const qs = new URLSearchParams({ action, ...params });
        const r = await fetch(`${API}?${qs}`, {
            method,
            headers: body ? { 'Content-Type': 'application/json' } : {},
            body: body ? JSON.stringify(body) : undefined
        });
        const data = await r.json().catch(() => ({ error: 'Ошибка сервера' }));
        if (!r.ok) throw new Error(data.error || 'Ошибка');
        return data;
    }

    function showMsg(text, ok) {
        msg.textContent = text || '';
        msg.className = 'booking-msg' + (text ? (ok ? ' booking-msg--ok' : ' booking-msg--err') : '');
    }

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
            if (cell < todayZero) {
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

    function renderSlots() {
        const today = iso(new Date()) === (selectedDate ? iso(selectedDate) : '');
        const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
        timeSlots.forEach((slot) => {
            const t = slot.textContent.trim();
            const [h, m] = t.split(':').map(Number);
            const past = today && h * 60 + m <= nowMin;
            const taken = busy.includes(t);
            slot.disabled = !selectedDate || taken || past;
            slot.classList.toggle('time-slot--busy', !!selectedDate && (taken || past));
            slot.classList.toggle('time-slot--selected', t === selectedTime && !slot.disabled);
        });
        if (selectedTime && timeSlots.find((s) => s.textContent.trim() === selectedTime)?.disabled) selectedTime = null;
        updateSubmit();
    }

    async function selectDate(date) {
        selectedDate = date;
        selectedTime = null;
        busy = [];
        showMsg('');
        dateLabel.textContent = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        renderCalendar();
        renderSlots();
        try {
            busy = (await api('busy', { params: { date: iso(date) } })).busy;
        } catch (e) {
            showMsg('Не удалось загрузить свободное время', false);
        }
        renderSlots();
    }

    function updateSubmit() {
        submitBtn.disabled = !(selectedDate && selectedTime && serviceEl.value
            && nameEl.value.trim().length >= 2 && phoneEl.value.replace(/\D/g, '').length >= 10);
    }

    timeSlots.forEach((slot) => slot.addEventListener('click', () => {
        if (slot.disabled) return;
        selectedTime = slot.textContent.trim();
        renderSlots();
    }));
    [serviceEl, nameEl, phoneEl].forEach((el) => el.addEventListener('input', updateSubmit));

    submitBtn.addEventListener('click', async () => {
        submitBtn.disabled = true;
        showMsg('');
        try {
            const res = await api('book', {
                method: 'POST',
                body: {
                    date: iso(selectedDate), time: selectedTime,
                    service: serviceEl.value, name: nameEl.value.trim(),
                    phone: phoneEl.value, token: getToken()
                }
            });
            setToken(res.token);
            showMsg(`Вы записаны на ${fmtDate(iso(selectedDate))} в ${selectedTime}. Ждём вас!`, true);
            selectedTime = null;
            busy = (await api('busy', { params: { date: iso(selectedDate) } })).busy;
            renderSlots();
            loadMyBookings();
        } catch (e) {
            showMsg(e.message, false);
            if (selectedDate) {
                try { busy = (await api('busy', { params: { date: iso(selectedDate) } })).busy; } catch (_) {}
                renderSlots();
            }
        }
    });

    async function loadMyBookings() {
        const token = getToken();
        if (!token) { myBlock.hidden = true; return; }
        try {
            const { bookings } = await api('my', { params: { token } });
            myList.innerHTML = '';
            myBlock.hidden = bookings.length === 0;
            bookings.forEach((b) => {
                const li = document.createElement('li');
                const text = document.createElement('span');
                text.textContent = `${fmtDate(b.date)}, ${b.time} — ${b.service}`;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = 'Отменить';
                btn.addEventListener('click', async () => {
                    if (!confirm('Отменить запись?')) return;
                    try {
                        await api('cancel', { method: 'POST', body: { id: b.id, token } });
                        loadMyBookings();
                        if (selectedDate) selectDate(selectedDate);
                    } catch (e) { showMsg(e.message, false); }
                });
                li.append(text, btn);
                myList.appendChild(li);
            });
        } catch (e) { /* молча */ }
    }

    $('prevMonth').addEventListener('click', () => { month--; if (month < 0) { month = 11; year--; } renderCalendar(); });
    $('nextMonth').addEventListener('click', () => { month++; if (month > 11) { month = 0; year++; } renderCalendar(); });

    function closeModal() { modal.close(); document.body.style.overflow = ''; }
    function openModal() {
        renderCalendar();
        renderSlots();
        loadMyBookings();
        modal.showModal();
        document.body.style.overflow = 'hidden';
    }
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);
    modal.addEventListener('cancel', (e) => { e.preventDefault(); closeModal(); });

    // Все ссылки href="#booking" и "#my-bookings" открывают окно
    document.querySelectorAll('a[href="#booking"], a[href="#my-bookings"]').forEach((a) => {
        (a.closest('button') || a).addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    });
})();