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


//МОДАЛЬНОЕ ОКНО ЗАПИСИ =====
(function () {
    // ↓↓↓ ВСТАВЬТЕ СВОИ ДАННЫЕ из Supabase (Project Settings → API) ↓↓↓
    const SUPABASE_URL = 'https://sb_publishable_lva1EuL7QNfFnAJ7cXhPxg_lUeJOfit.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_lva1EuL7QNfFnAJ7cXhPxg_lUeJOfit';
    // ↑↑↑ эти значения публичные, это нормально — данные защищены правилами в базе ↑↑↑

    const TOKEN_KEY = 'dbrows_token';
    const $ = (id) => document.getElementById(id);

    const modal = $('bookingModal');
    if (!modal) return;
    if (!window.supabase) { console.error('supabase-js не подключён'); return; }
    const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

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
        const { data, error } = await sb.rpc(fn, args);
        if (error) throw new Error(error.message || 'Ошибка');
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
        const today = selectedDate && iso(selectedDate) === iso(new Date());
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

    async function loadBusy() {
        busy = await rpc('get_busy', { p_date: iso(selectedDate) });
    }

    async function selectDate(date) {
        selectedDate = date;
        selectedTime = null;
        busy = [];
        showMsg('');
        dateLabel.textContent = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
        renderCalendar();
        renderSlots();
        try { await loadBusy(); } catch (e) { showMsg('Не удалось загрузить свободное время', false); }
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
            await rpc('create_booking', {
                p_date: iso(selectedDate), p_time: selectedTime,
                p_service: serviceEl.value, p_name: nameEl.value.trim(),
                p_phone: phoneEl.value, p_token: getToken()
            });
            showMsg(`Вы записаны на ${fmtDate(iso(selectedDate))} в ${selectedTime}. Ждём вас!`, true);
            selectedTime = null;
            await loadBusy();
            renderSlots();
            loadMyBookings();
        } catch (e) {
            showMsg(e.message, false);
            try { await loadBusy(); } catch (_) {}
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
                text.textContent = `${fmtDate(b.day)}, ${b.slot} — ${b.service}`;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.textContent = 'Отменить';
                btn.addEventListener('click', async () => {
                    if (!confirm('Отменить запись?')) return;
                    try {
                        await rpc('cancel_booking', { p_id: b.id, p_token: token });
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

    document.querySelectorAll('a[href="#booking"], a[href="#my-bookings"]').forEach((a) => {
        (a.closest('button') || a).addEventListener('click', (e) => { e.preventDefault(); openModal(); });
    });
})();