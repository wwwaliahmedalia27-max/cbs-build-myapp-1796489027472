document.addEventListener('DOMContentLoaded', () => {
    // Helpers
    const pad = (num) => num.toString().padStart(2, '0');
    
    // 1. Main Clock (Analog & Digital)
    const handHour = document.getElementById('handHour');
    const handMin = document.getElementById('handMin');
    const handSec = document.getElementById('handSec');
    const digitalTime = document.getElementById('digitalTime');
    const digitalDate = document.getElementById('digitalDate');

    // Add clock labels (12, 3, 6, 9) dynamically
    const clockContainer = document.querySelector('.analog-clock');
    const labelsHTML = `
        <div class="clock-face-labels">
            <span style="grid-column: 1 / span 1; grid-row: 1 / span 1;">12</span>
            <span style="grid-column: 2 / span 1; grid-row: 1 / span 2; text-align:left;">3</span>
            <span style="grid-column: 1 / span 1; grid-row: 2 / span 2; text-align:left;">9</span>
            <span style="grid-column: 1 / span 1; grid-row: 2 / span 1;">6</span>
        </div>
    `;
    // A simpler absolute positioning might be better to avoid grid confusion.
    // Let's just add 12, 6, 9, 3 with absolute positioning in JS for precision.
    const createLabel = (text, top, left, right, bottom) => {
        const span = document.createElement('span');
        span.innerText = text;
        span.style.position = 'absolute';
        span.style.color = '#cbd5e1';
        span.style.fontWeight = 'bold';
        span.style.fontSize = '1rem';
        span.style.zIndex = '1';
        if(top) span.style.top = top;
        if(bottom) span.style.bottom = bottom;
        if(left) span.style.left = left;
        if(right) span.style.right = right;
        if(left || right) span.style.textAlign = 'center';
        return span;
    };
    clockContainer.appendChild(createLabel('12', '10px', null, null, null)).style.left='50%';
    clockContainer.lastChild.style.marginLeft='-10px';
    clockContainer.appendChild(createLabel('6', null, null, null, '10px')).style.left='50%';
    clockContainer.lastChild.style.marginLeft='-10px';
    clockContainer.appendChild(createLabel('9', null, null, '10px', '50%')).style.marginTop='-10px';
    clockContainer.appendChild(createLabel('3', null, '10px', null, '50%')).style.marginTop='-10px';

    function updateTime() {
        const now = new Date();
        const hours = now.getHours();
        const mins = now.getMinutes();
        const secs = now.getSeconds();
        
        // Update Digital
        digitalTime.textContent = `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
        
        const days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
        const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
        digitalDate.textContent = `${days[now.getDay()]}، ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

        // Update Analog
        // Seconds (360 / 60 = 6 degrees)
        const secDeg = (secs * 6) + ((now.getMilliseconds() / 1000) * 6);
        handSec.style.transform = `rotate(${secDeg}deg)`;
        
        // Minutes (360 / 60 = 6 degrees)
        const minDeg = mins * 6 + (secs * 0.1); 
        handMin.style.transform = `rotate(${minDeg}deg)`;
        
        // Hours (360 / 12 = 30 degrees)
        const hourDeg = (hours % 12) * 30 + (mins * 0.5);
        handHour.style.transform = `rotate(${hourDeg}deg)`;

        checkAlarm(); // Check if alarm triggers
    }
    setInterval(updateTime, 1000); // 1000ms is smooth enough for second accuracy, use requestAnimationFrame if smoother needed but interval is fine for battery.
    updateTime(); 

    // 2. Tabs Logic
    const tabs = document.querySelectorAll('.tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const targetId = `tab-${tab.dataset.tab}`;
            contents.forEach(c => {
                if (c.id === targetId) {
                    c.classList.add('active');
                } else {
                    c.classList.remove('active');
                }
            });
        });
    });

    // 3. Timer Logic (Countdown)
    const timerH = document.getElementById('timerH');
    const timerM = document.getElementById('timerM');
    const timerS = document.getElementById('timerS');
    const timerDisplay = document.getElementById('timerDisplay');
    const timerStartBtn = document.getElementById('timerStart');
    const timerResetBtn = document.getElementById('timerReset');
    
    let timerInterval = null;
    let timerSecondsLeft = 0;
    let timerRunning = false;

    function updateTimerDisplay() {
        const h = Math.floor(timerSecondsLeft / 3600);
        const m = Math.floor((timerSecondsLeft % 3600) / 60);
        const s = timerSecondsLeft % 60;
        timerDisplay.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    }

    function startTimer() {
        if (timerRunning) return;
        
        const h = parseInt(timerH.value) || 0;
        const m = parseInt(timerM.value) || 0;
        const s = parseInt(timerS.value) || 0;
        
        timerSecondsLeft = h * 3600 + m * 60 + s;
        
        if (timerSecondsLeft <= 0) return;

        timerRunning = true;
        timerStartBtn.textContent = "جارٍ التوقيت";
        timerStartBtn.disabled = true;
        
        timerInterval = setInterval(() => {
            timerSecondsLeft--;
            updateTimerDisplay();
            
            if (timerSecondsLeft <= 0) {
                clearInterval(timerInterval);
                timerRunning = false;
                timerStartBtn.textContent = "انتهى";
                // Trigger Sound
                playBeep(); 
            }
        }, 1000);
    }

    function resetTimer() {
        clearInterval(timerInterval);
        timerRunning = false;
        timerStartBtn.textContent = "ابدأ";
        timerStartBtn.disabled = false;
        updateTimerDisplay(); // Update to inputs
        const h = parseInt(timerH.value) || 0;
        const m = parseInt(timerM.value) || 0;
        const s = parseInt(timerS.value) || 0;
        timerSecondsLeft = h * 3600 + m * 60 + s;
    }

    timerStartBtn.addEventListener('click', startTimer);
    timerResetBtn.addEventListener('click', resetTimer);
    
    // Initialize Timer display
    const initH = parseInt(timerH.value) || 0;
    const initM = parseInt(timerM.value) || 0;
    const initS = parseInt(timerS.value) || 0;
    timerSecondsLeft = initH * 3600 + initM * 60 + initS;
    updateTimerDisplay();

    // 4. Stopwatch Logic (Count Up)
    const stopwatchStartBtn = document.getElementById('stopwatchStart');
    const stopwatchResetBtn = document.getElementById('stopwatchReset');
    const stopwatchLapBtn = document.getElementById('stopwatchLap');
    const stopwatchDisplay = document.getElementById('stopwatchDisplay');
    const lapsList = document.getElementById('lapsList');
    
    let stopwatchInterval = null;
    let stopwatchMs = 0;
    let stopwatchRunning = false;
    let lapCounter = 0;

    function formatStopwatch(ms) {
        const totalSecs = ms / 1000;
        const hours = Math.floor(totalSecs / 3600);
        const mins = Math.floor((totalSecs % 3600) / 60);
        const secs = Math.floor(totalSecs % 60);
        const centis = Math.floor((totalSecs * 100) % 100);
        return `${pad(hours)}:${pad(mins)}:${pad(secs)}.${pad(centis)}`;
    }

    function toggleStopwatch() {
        if (!stopwatchRunning) {
            // Start
            stopwatchRunning = true;
            stopwatchStartBtn.textContent = "إيقاف";
            stopwatchLapBtn.classList.remove('hidden');
            
            const lastTick = Date.now();
            stopwatchInterval = setInterval(() => {
                const diff = Date.now() - lastTick;
                stopwatchMs += diff;
                stopwatchDisplay.textContent = formatStopwatch(stopwatchMs);
            }, 50); // 50ms for smoother centiseconds
        } else {
            // Stop
            stopwatchRunning = false;
            clearInterval(stopwatchInterval);
            stopwatchStartBtn.textContent = "بدء";
            stopwatchResetBtn.classList.remove('hidden');
        }
    }

    function addLap() {
        lapCounter++;
        const li = document.createElement('li');
        li.className = 'laps-item';
        li.innerHTML = `<span>لفة ${lapCounter}</span> <span>${formatStopwatch(stopwatchMs)}</span>`;
        lapsList.prepend(li); // Add to top
    }

    function resetStopwatch() {
        if (stopwatchRunning) toggleStopwatch(); // Force Stop
        stopwatchMs = 0;
        stopwatchDisplay.textContent = "00:00:00.00";
        lapsList.innerHTML = '';
        lapCounter = 0;
        stopwatchStartBtn.textContent = "بدء";
        stopwatchResetBtn.classList.add('hidden');
        stopwatchLapBtn.classList.add('hidden');
    }

    stopwatchStartBtn.addEventListener('click', toggleStopwatch);
    stopwatchLapBtn.addEventListener('click', addLap);
    stopwatchResetBtn.addEventListener('click', resetStopwatch);

    // 5. World Clocks
    const worldContainer = document.getElementById('worldWatchContainer');
    const timeZones = ['Asia/Riyadh', 'UTC', 'America/New_York', 'Europe/London'];

    function updateWorldClocks() {
        worldContainer.innerHTML = '';
        timeZones.forEach(tz => {
            const options = { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' };
            const hours = new Intl.DateTimeFormat('ar-SA', options).format(new Date());
            
            const div = document.createElement('div');
            div.className = 'world-watch';
            div.innerHTML = `<span class="world-name">${tz}</span> <span class="world-time">${hours}</span>`;
            worldContainer.appendChild(div);
        });
    }
    updateWorldClocks();
    setInterval(updateWorldClocks, 1000);

    // 6. Alarm Feature
    const alarmBtn = document.getElementById('alarmBtn');
    const alarmCard = document.getElementById('alarmCard');
    const alarmInput = document.getElementById('alarmInput');
    const saveAlarmBtn = document.getElementById('saveAlarm');
    const clearAlarmBtn = document.getElementById('clearAlarm');
    const alarmStatus = document.getElementById('alarmStatus');
    const aleterModal = document.getElementById('alerter');
    const closeAlarmBtn = document.getElementById('closeAlarm');
    const alarmCurrentTimeDisplay = document.getElementById('alarmCurrentTime');
    
    let scheduledAlarm = null; // {h: number, m: number, s: number}

    alarmBtn.addEventListener('click', () => {
        alarmCard.classList.toggle('hidden');
        hideStopwatch();
    });

    function hideStopwatch() {
        // Simple UI transition (Optional)
        document.getElementById('tab-timer').classList.add('active');
        document.querySelector('[data-tab="timer"]').classList.add('active');
    }

    saveAlarmBtn.addEventListener('click', () => {
        const timeStr = alarmInput.value;
        if (!timeStr) return;
        
        const [h, m] = timeStr.split(':').map(Number);
        // Force seconds to 0 for standard alarm behavior, or check seconds.
        scheduledAlarm = { h, m, s: 0 };
        
        alarmStatus.innerHTML = `تم ضبط المنبه على: <strong>${pad(h)}:${pad(m)}</strong>`;
        alarmStatus.style.color = 'var(--accent-color)';
        
        checkAlarm(); // Immediate check in case time is passing
    });

    clearAlarmBtn.addEventListener('click', () => {
        scheduledAlarm = null;
        alarmStatus.innerHTML = '<span style="color:#94a3b8">لا يوجد منبه مفعّل</span>';
    });
    
    // Initial alarm status
    if(!scheduledAlarm) alarmStatus.innerHTML = '<span style="color:#94a3b8">اضغط على ايقونة الجرس لضبط منبه</span>';

    function checkAlarm() {
        if (!scheduledAlarm) return;
        
        const now = new Date();
        const nowH = now.getHours();
        const nowM = now.getMinutes();
        const nowS = now.getSeconds();

        // Simple Match Logic: If hour and minute match, trigger once
        if (nowH === scheduledAlarm.h && nowM === scheduledAlarm.m && nowS === 0) {
            triggerAlarm();
        }
    }

    function triggerAlarm() {
        aleterModal.classList.remove('hidden');
        alarmCurrentTimeDisplay.textContent = digitalTime.textContent;
        // Play beep
        playBeep(3); // 3 beeps
    }

    closeAlarmBtn.addEventListener('click', () => {
        aleterModal.classList.add('hidden');
    });

    // Simple Web Audio API for Beep (No external files)
    function playBeep(count = 1) {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        let offset = 0;
        for(let i=0; i<count; i++) {
            let osc = ctx.createOscillator();
            let gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 400; // 400Hz
            gain.gain.setValueAtTime(0.1, ctx.currentTime + offset);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + offset + 0.3);
            osc.start(ctx.currentTime + offset);
            osc.stop(ctx.currentTime + offset + 0.3);
            offset += 0.6; // Interval between beeps
        }
    }
});