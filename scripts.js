let selisihWaktuMilidetik = 0; 
let intervalJam = null; 

const kota = document.getElementById("kota");
const kotaPilihan = document.getElementById("zona-pilihan");

async function inisialisasiJam(zonaWaktu = "Asia/Jakarta") {
    const domJam = document.getElementById("jam");
    if (!domJam) return;

    const urlAsli = `https://timeapi.io/api/v1/time/current/zone?timezone=${encodeURIComponent(zonaWaktu)}`;
    const proxyUrl = "https://corsproxy.io/?" + encodeURIComponent(urlAsli);

    try {
        domJam.textContent = "Loading..."; 
        domJam.style.color = "#6b7280"; 

        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error("Gagal mengambil data dari server");

        const data = await response.json();
        
        if (!data.date_time) throw new Error("Properti date_time tidak ditemukan");

        const waktuServer = new Date(data.date_time); 
        const waktuLaptop = new Date();

        selisihWaktuMilidetik = waktuServer.getTime() - waktuLaptop.getTime();

        mulaiJamBerdetak();

    } catch (error) {
        console.error("Detail Error:", error);
        domJam.textContent = "Gagal Sinkronisasi";
        domJam.style.color = "#ef4444"; 
    }
}

function mulaiJamBerdetak() {
    const domJam = document.getElementById("jam");
    domJam.style.color = ""; 

    if (intervalJam) clearInterval(intervalJam);

    intervalJam = setInterval(() => {
        const sekarang = new Date();
        const waktuRealTime = new Date(sekarang.getTime() + selisihWaktuMilidetik);

        const jam = String(waktuRealTime.getHours()).padStart(2, '0');
        const menit = String(waktuRealTime.getMinutes()).padStart(2, '0');
        const detik = String(waktuRealTime.getSeconds()).padStart(2, '0');

        domJam.textContent = `${jam}:${menit}:${detik}`;
    }, 1000); 
}

async function getKota() {
    const urlAsli = `https://timeapi.io/api/v1/timezone/availabletimezones`;
    const proxyUrl = "https://corsproxy.io/?" + encodeURIComponent(urlAsli);

    try {
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error("Gagal mengambil data dari server"); 

        const data = await response.json(); 

        kota.innerHTML = ""; 

        kota.innerHTML = `<option value="Asia/Jakarta" selected>Asia/Jakarta (Default)</option>`;

        data.forEach(item => {
            if (item !== "Asia/Jakarta") {
                kota.innerHTML += `<option value="${item}">${item}</option>`;
            }
        });

    } catch (error) {
        console.error("Detail Error:", error);
    }
}

kota.addEventListener("change", function(event) {
    const zonaTerpilih = event.target.value;
    
    if (kotaPilihan) {
        kotaPilihan.textContent = zonaTerpilih;
    }

    inisialisasiJam(zonaTerpilih);
});


document.addEventListener("DOMContentLoaded", () => {
    inisialisasiJam(); 
    getKota();
});