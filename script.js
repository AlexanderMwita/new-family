import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, push, set, onValue, onChildAdded } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAkNPcAd31DY-uprjdVvN72dsBs60QpVgg",
    authDomain: "onefamily-7dfeb.firebaseapp.com",
    databaseURL: "https://onefamily-7dfeb-default-rtdb.firebaseio.com",
    projectId: "onefamily-7dfeb",
    storageBucket: "onefamily-7dfeb.firebasestorage.app",
    messagingSenderId: "690649907453",
    appId: "1:690649907453:web:46d51cd1b893bc34e63e94"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

window.ingiaNaGoogle = () => signInWithPopup(auth, provider);

onAuthStateChanged(auth, (user) => {
    if (user) {
        document.getElementById('auth-container').style.display = 'none';
        document.getElementById('main-app').style.display = 'block';
        anzishaApp(user);
    }
});

function anzishaApp(user) {
    // 1. Members
    const membersRef = ref(database, 'members/' + user.uid);
    set(membersRef, { name: user.displayName, photo: user.photoURL });
    onValue(ref(database, 'members'), (s) => {
        const list = document.getElementById('members-list');
        list.innerHTML = "";
        Object.values(s.val() || {}).forEach(m => {
            list.innerHTML += `<div class="member-item"><img src="${m.photo}" class="member-img"><span>${m.name}</span></div>`;
        });
    });

    // 2. Salio
    onValue(ref(database, 'salio'), (s) => {
        document.getElementById('salio-namba').innerText = (s.val() || 0).toLocaleString() + " TZS";
    });
    window.hifadhiTaarifa = () => {
        const k = document.getElementById('kiasi').value;
        if(k) set(ref(database, 'salio'), parseInt(k));
    };

    // 3. Kalenda
    window.hifadhiTukio = () => {
        const t = document.getElementById('event-title').value;
        const d = document.getElementById('event-date').value;
        if(t && d) push(ref(database, 'kalenda'), { jina: t, tarehe: d });
    };
    onValue(ref(database, 'kalenda'), (s) => {
        const el = document.getElementById('event-list');
        el.innerHTML = "";
        Object.values(s.val() || {}).forEach(v => {
            el.innerHTML += `<li style="background:#334155; padding:10px; margin-bottom:5px; border-radius:5px;">📅 ${v.tarehe} - ${v.jina}</li>`;
        });
    });

    // 4. Chat
    window.tumaUjumbe = () => {
        const inp = document.getElementById('chat-input');
        if(inp.value) push(ref(database, 'ujumbe'), { m: inp.value, n: user.displayName });
        inp.value = "";
    };
    onChildAdded(ref(database, 'ujumbe'), (s) => {
        const d = s.val();
        document.getElementById('chat-box').innerHTML += `<p><b>${d.n}:</b> ${d.m}</p>`;
    });
}

window.toggleMembers = () => {
    const s = document.getElementById('members-sidebar');
    s.style.left = s.style.left === "0px" ? "-280px" : "0px";
};