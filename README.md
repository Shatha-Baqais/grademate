# GradeMate 🎓

**A multilingual GPA calculator that works with grading scales from around the world.**

Pick your grading scale, add your courses, and get your semester and cumulative GPA instantly, then see what it equals on other scales.

🔗 **Live demo:** https://shatha-baqais.github.io/grademate/

## ✨ Features

- 📐 **9 grading scales**: 4.0 (USA), 5.0 and 4.0 (Saudi Arabia), Turkey, 4.5 and 4.3 (South Korea), 10 (India), 20 (France), and percentage
- 🔄 **Scale conversion**: see your GPA on every other scale
- 📊 **Semester and cumulative GPA**
- 🎯 **Target GPA planner**: find out what you need next semester to reach your goal
- 🌍 **10 languages**: English, العربية, Türkçe, Français, Español, Deutsch, 中文, 日本語, 한국어, हिन्दी (with right-to-left support for Arabic)
- 🌙 **Dark and light mode**
- 🔔 **In-app notifications**
- 📋 **Copy your result** to share it
- 💾 **Auto-save**: your data stays in your browser
- 📱 **Responsive**: works on phones and desktops

## 🧮 How it works

```
Semester GPA   = Σ (credit hours × grade points) ÷ Σ credit hours
Cumulative GPA = (semester points + previous GPA × previous hours) ÷ total hours
```

Conversion between scales is approximate, based on the percentage of the maximum.

## 🚀 Run it locally

```bash
git clone https://github.com/Shatha-Baqais/grademate.git
cd grademate
```

Then open `index.html` in your browser. No installation needed.

## 📁 Project structure

```
grademate/
├── index.html       # Page structure
├── assets/logo.svg  # Logo
├── css/style.css    # Design, dark and light themes
└── js/
    ├── scales.js    # Grading scales data
    ├── i18n.js      # Translations
    └── app.js       # App logic
```

## 🛠️ Built with

HTML · CSS · Vanilla JavaScript (no frameworks)

## 🌐 Add a language or a scale

- **Language**: copy the `en` block in `js/i18n.js` and translate the words.
- **Scale**: add an object to `SCALES` in `js/scales.js`, and its description in `js/i18n.js` as `scale_<id>`.

## 📄 License

MIT
