# משחק אחיות

משחק תלת־ממד בעברית לילדות: מטיילים בין שלושה בתים, פותחים דלתות, נוהגים, פותרים חידות חשבון, לומדים אנגלית, טבע ופרשת השבוע, וקונים בחנות.

**לשחק:** https://yair-hamo.github.io/three-little-houses/

ההתקדמות נשמרת רק בדפדפן (localStorage), במכשיר שבו משחקים. אין שרת ואין איסוף מידע.

## בנייה

```
npm ci
node build.mjs         # קובץ אחד שעובד בלי אינטרנט: המשחק.html
node build.mjs --web   # הגרסה לאתר, בתיקייה web/
```

כל דחיפה ל־`main` בונה ומפרסמת את האתר לבד.

## קרדיטים

- [three.js](https://threejs.org) (MIT)
- הקראה: BlueTTS (MIT), קול דוברת מתוך LibriTTS-R (CC BY 4.0)
- גופנים: Fredoka, Frank Ruhl Libre (OFL)
