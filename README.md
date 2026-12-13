# Hayal Kırıklığı Hesaplayıcı 😔➡️📉
> Beklentinin gerçeklikle kavgası, artık bir sayısal gerçek.

[![Live Demo](https://img.shields.io/badge/Canlı%20Demo-Netlify-00C7B7?logo=netlify&logoColor=white)](https://ajan-disappointment-calculator-753.netlify.app)
[![License: MIT](https://img.shields.io/badge/Lisans-MIT-yellow.svg)](LICENSE)
[![Tech](https://img.shields.io/badge/Teknoloji-HTML%2FCSS%2FJS%20(Vanilla)-f7df1e?logo=javascript&logoColor=black)]()

---

## ✨ Özellikler

*   **Etkileşimli Kaydırıcılar:** *Beklenti* ile *Gerçeklik* arasındaki uçurumu sürükleyerek anlık **Kırılma Yüzdesi**'ni hesapla.
*   **5 Kademeli Duygusal Durum:** Sonuca göre *"Hayat Devam Ediyor"* 😌'dan *"Kafayı Yedin"* 🤯'e kadar 5 farklı emoji ve mikro metin kombinasyonu.
*   **Gerçeklik Çekmesi Butonu:** İçini doldurmak için rastgele **Stoa felsefesi alıntısı** veya **komik üstüstsel bir gerçek** getirir.
*   **SVG Paylaşım Kartı:** Sonucunu resimsiz, sadece CSS ve emoji ile çizilen şık bir **SVG** olarak indirip paylaş.
*   **Klavye Kısayolları:** Ok tuşları ile ayar yap, `Enter` ile hesapla, `Escape` ile sıfırla — fareye gerek kalmaz.
*   **Kişisel İstatistikler (LocalStorage):** *En Büyük Kırılman* ve *Ortalama Dayanıklılık* skorun tarayıcında saklanır, sadece sen bilirsin.

---

## 🛠 Teknolojiler

*   **HTML5** — Anlamsal ve erişilebilir yapı.
*   **CSS3** — CSS Variables, Flexbox/Grid, `clamp()` ile fluid tipografi, `prefers-reduced-motion` desteği.
*   **Vanilla JavaScript (ES6+)** — Modüller, `localStorage` API, `Blob`/`URL.createObjectURL` ile SVG export, sıfır bağımlılık.

---

## 🚀 Kurulum ve Çalıştırma

Derleme, build aracı veya `node_modules` **yok**. Sadece tarayıcı.

```bash
# 1. Depoyu klonla
git clone https://github.com/kullanici-adi/disappointment-calculator.git

# 2. Klasöre gir
cd disappointment-calculator

# 3. index.html'i tarayıcında aç
# Linux/macOS:
open index.html
# Windows:
start index.html
# Veya VS Code "Live Server" eklentisi ile sun.
```

---

## 📂 Proje Yapısı

```text
disappointment-calculator/
├── index.html        # Ana yapı, SEO ve erişilebilirlik
├── style.css         # Tüm stiller, temalar ve animasyonlar
├── app.js            # Mantık, state yönetimi, SVG export
├── data/
│   └── quotes.js     # Stoa alıntıları ve komik gerçekler (modül)
└── LICENSE           # MIT Lisansı
```

---

## ⌨️ Klavye Kısayolları

| Tuş | Eylem |
| :--- | :--- |
| `←` / `→` | Seçili kaydırıcıyı 1 birim değiştir |
| `Shift` + `←` / `→` | Seçili kaydırıcıyı 10 birim değiştir |
| `Tab` | Kaydırıcılar arası geçiş (Beklenti ↔ Gerçeklik) |
| `Enter` | Hesapla / Sonucu kilitle |
| `Escape` | Formu sıfırla ve odaklan |

---

## 📜 Lisans

**MIT Lisansı** — İstediğin gibi kullan, değiştir, dağıt. Tek şart: lisans kopyası taşınsın. Detaylar için [`LICENSE`](LICENSE) dosyasına bak.

---

> *Not: Bu araç terapi değildir, sadece karikatürdür. Kırılma puanın 100 çıkarsa... bence biraz dışarıya çık, hava al.* 🌿
