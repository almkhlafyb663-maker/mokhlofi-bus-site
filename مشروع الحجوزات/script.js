const scriptURL = 'https://script.google.com/macros/s/AKfycbzdtDKDI7a8IDJlJhZBI8EwQNag6UcDKewVaoTfkp_rK5n9eHcZSC3_yjBOaEXrQS6c/exec';
const form = document.getElementById('bookingForm');
let allBookedData = [];
const capacities = { 'f': 2, 'm': 4, 'b': 4 };

window.onload = function() { loadBookings(); };

function loadBookings() {
    fetch(scriptURL).then(res => res.json()).then(data => {
        allBookedData = data;
        updateSeatUI();
    });
}

function updateSeatUI() {
    const driver = document.getElementById('driver').value;
    const direction = document.getElementById('direction').value;
    
    document.querySelectorAll('input[name="seat"]').forEach(cb => {
        cb.disabled = false;
        cb.checked = false;
        cb.parentElement.classList.remove('booked-red');

        const sec = cb.value[0]; 
        let alreadyBooked = 0;
        allBookedData.forEach(b => {
            if (b.driver === driver && b.direction === direction && b.seatId.startsWith(sec)) {
                alreadyBooked += 1; 
            }
        });

        const isExactTaken = allBookedData.some(b => b.driver === driver && b.direction === direction && b.seatId === cb.value);
        if (isExactTaken || alreadyBooked >= capacities[sec]) {
            cb.disabled = true;
            cb.parentElement.classList.add('booked-red');
        }
    });
}

// هذه هي الدالة الصحيحة التي تجمع بين تبديل الصور وتحديث البيانات
function changeDriver() {
    const driver = document.getElementById('driver').value;
    const driverImage = document.getElementById('driverImage');
    const driverLabel = document.getElementById('driverNameLabel');

    if (driver === "سلطان") {
        driverImage.src = "soltan.jpg"; 
        driverLabel.innerText = "السائق: سلطان";
    } else if (driver === "وسام") {
        driverImage.src = "wesam.jpg"; 
        driverLabel.innerText = "السائق: وسام";
    }

    loadBookings(); // تحديث الحجوزات للسائق الجديد
}

// أزرار الحجز السريع
function selectSection(prefix) {
    document.querySelectorAll(`input[name="seat"][value^="${prefix}"]`).forEach(cb => { if(!cb.disabled) cb.checked = true; });
}
function selectAllBus() {
    document.querySelectorAll('input[name="seat"]').forEach(cb => { if(!cb.disabled) cb.checked = true; });
}

form.addEventListener('submit', e => {
    e.preventDefault();
    const type = document.getElementById('serviceType').value;

    if (type === 'seat') {
        if (!document.getElementById('passengerName').value.trim() || !document.getElementById('passengerPhone').value.trim() || document.querySelectorAll('input[name="seat"]:checked').length === 0) {
            alert("⚠️ يرجى إكمال اسم الراكب ورقمه واختيار المقاعد!"); return;
        }
    } else {
        if (!document.getElementById('senderName').value.trim() || !document.getElementById('receiverName').value.trim() || !document.getElementById('parcelDesc').value.trim()) {
            alert("⚠️ يرجى إكمال بيانات الطرد (المرسل والمستلم والوصف)!"); return;
        }
    }

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.innerText = "جاري الحجز...";
    submitBtn.disabled = true;

    fetch(scriptURL, { method: 'POST', body: new FormData(form), mode: 'no-cors' })
    .then(() => { window.location.href = createWAMessage(); });
});

function createWAMessage() {
    const driver = document.getElementById('driver').value; 
    let phone = "";

    if (driver === "سلطان") {
        phone = "967716196180"; 
    } else if (driver === "وسام") {
        phone = "967774019290"; 
    }

    const type = document.getElementById('serviceType').value;
    const dir = document.getElementById('direction').value;
    
    let text = `*طلبية جديدة - ${driver}*\n*الاتجاه:* ${dir}\n`;
    
    if (type === 'seat') {
        const seats = Array.from(document.querySelectorAll('input[name="seat"]:checked')).map(c => c.parentElement.innerText.trim());
        text += `*الراكب:* ${document.getElementById('passengerName').value}\n*المقاعد:* ${seats.join(' + ')}`;
    } else {
        text += `*طرد من:* ${document.getElementById('senderName').value}\n*إلى:* ${document.getElementById('receiverName').value}\n*وصف:* ${document.getElementById('parcelDesc').value}`;
    }

    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function toggleFields() {
    const type = document.getElementById('serviceType').value;
    document.getElementById('seatSection').style.display = (type === 'seat') ? 'block' : 'none';
    document.getElementById('parcelFields').style.display = (type === 'parcel') ? 'block' : 'none';
}