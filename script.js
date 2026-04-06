// ตัวแปรเก็บค่าสถิติเริ่มต้น
let stats = { budget: 50, approval: 50, air: 50 };

// เพิ่มความเครียดของเหตุการณ์ให้สมจริงกับธีมพรีเซนต์ (สามารถแก้ตรงนี้ได้ตามใจชอบ)
const events = [
    {
        title: "🏭 สั่งปิดโรงงานปล่อยควันดำ",
        description: "โรงงานขนาดใหญ่แอบปล่อยควันผิดกฎหมาย ท่านจะส่งทีมเข้าจับกุมทันทีหรือไม่?",
        choices: [
            { text: "ปราบปรามทันที (ประชาชนชอบ)", effects: { budget: -10, approval: 20, air: 25 } },
            { text: "แค่ส่งหนังสือเตือน (เกรงใจทุน)", effects: { budget: 5, approval: -20, air: -25 } }
        ]
    },
    {
        title: "🚗 ประกาศเขตห้ามรถยนต์ส่วนตัว",
        description: "พื้นที่ใจกลางเมืองค่าฝุ่นพุ่งสูง ท่านจะห้ามรถยนต์ส่วนตัววิ่งในวันคี่หรือไม่?",
        choices: [
            { text: "บังคับใช้ (อากาศดีขึ้นมาก)", effects: { budget: -10, approval: -25, air: 30 } },
            { text: "ปล่อยไป ให้คนทนเอา", effects: { budget: 0, approval: 10, air: -15 } }
        ]
    }
    // เพิ่มเหตุการณ์ต่อตรงนี้ได้เลยตามโครงสร้างเดิม...
];

let currentEventIndex = 0;

// ฟังก์ชันอัปเดตหน้าจอและ "แถบพลัง" ให้สมูท
function updateUI() {
    // อัปเดตตัวเลข
    document.getElementById('budget').innerText = stats.budget;
    document.getElementById('approval').innerText = stats.approval;
    document.getElementById('air').innerText = stats.air;
    
    // อัปเดต "แถบพลัง" (CSS transition ใน style.css จะทำให้มันวิ่งสมูท)
    document.getElementById('bar-budget').style.width = stats.budget + '%';
    document.getElementById('bar-approval').style.width = stats.approval + '%';
    document.getElementById('bar-air').style.width = stats.air + '%';
}

// ฟังก์ชันดึงเหตุการณ์มาแสดง พร้อมแอนิเมชัน "การ์ดเข้า"
function loadEvent() {
    const card = document.getElementById('event-card');
    
    // ตั้งค่า Game Over
    if (stats.budget === 0 || stats.approval === 0 || stats.air === 0) {
        document.getElementById('event-title').innerText = "💀 โดนขับไล่!";
        document.getElementById('event-desc').innerText = "คุณสอบตกในการบริหารเมือง ประชาชนไม่ทนอีกต่อไป!";
        document.querySelector('.choices').style.display = 'none';
        card.classList.add('flash-bad');
        return;
    }

    if (currentEventIndex >= events.length) {
        document.getElementById('event-title').innerText = "🎉 บรรลุภารกิจ!";
        document.getElementById('event-desc').innerText = "เมืองกลับมาหายใจสะดวกอีกครั้ง! ยินดีด้วยท่านผู้ว่าฯ!";
        document.querySelector('.choices').style.display = 'none';
        card.classList.add('flash-good');
        return;
    }

    const currentEvent = events[currentEventIndex];
    
    // แอนิเมชัน "การ์ดเข้า" (จากล่างขึ้นบน)
    card.classList.add('card-enter');
    card.classList.remove('card-idle', 'card-exit-left', 'card-exit-right');

    setTimeout(() => {
        document.getElementById('event-title').innerText = currentEvent.title;
        document.getElementById('event-desc').innerText = currentEvent.description;
        document.getElementById('btn-choice1').innerText = currentEvent.choices[0].text;
        document.getElementById('btn-choice2').innerText = currentEvent.choices[1].text;
        
        card.classList.remove('card-enter');
        card.classList.add('card-idle'); // กลับมาอยู่เฉยๆ
    }, 150); // รอจังหวะนิดนึงเพื่อให้แอนิเมชันเข้าทำงานเสร็จ
}

// ฟังก์ชันเมื่อผู้เล่นกดเลือกปุ่ม พร้อมแอนิเมชัน "การ์ดออก" และ "แถบแฟลช"
function makeChoice(choiceIndex) {
    const card = document.getElementById('event-card');
    const currentEvent = events[currentEventIndex];
    const effects = currentEvent.choices[choiceIndex].effects;

    // แอนิเมชัน "การ์ดออก" (ปัดซ้ายหรือขวา)
    card.classList.remove('card-idle');
    if (choiceIndex === 0) {
        card.classList.add('card-exit-left');
    } else {
        card.classList.add('card-exit-right');
    }

    // แฟลชแถบพลังเพื่อแจ้งผล (สมูทด้วยสี)
    const bars = ['bar-budget', 'bar-approval', 'bar-air'];
    bars.forEach(barId => {
        const valueKey = barId.replace('bar-', '');
        const effectValue = effects[valueKey];
        if (effectValue > 0) {
            document.getElementById(barId).classList.add('flash-good');
        } else if (effectValue < 0) {
            document.getElementById(barId).classList.add('flash-bad');
        }
    });

    // คำนวณผลกระทบ
    stats.budget += effects.budget;
    stats.approval += effects.approval;
    stats.air += effects.air;

    stats.budget = Math.max(0, Math.min(100, stats.budget));
    stats.approval = Math.max(0, Math.min(100, stats.approval));
    stats.air = Math.max(0, Math.min(100, stats.air));

    updateUI();

    // ไปเหตุการณ์ต่อไป (หลังจากรอให้แอนิเมชันออกเสร็จ)
    currentEventIndex++;
    
    setTimeout(() => {
        // ล้างสีแฟลชออก
        bars.forEach(barId => {
            document.getElementById(barId).classList.remove('flash-good', 'flash-bad');
        });
        loadEvent();
    }, 300); // รอให้แอนิเมชันการ์ดออกเล่นเสร็จ
}

// เริ่มเกมครั้งแรก
updateUI();
loadEvent();