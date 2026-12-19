// ===== GradeMate: grading scales =====
// Each scale has:
//   id      → a short unique name (its description is in i18n.js as "scale_<id>")
//   max     → the highest GPA on this scale
//   grades  → the letter grades and their points
//   numeric → true when students type a number (like 15/20) instead of picking a letter

const SCALES = [
  {
    id: "us4",
    max: 4,
    grades: [
      { label: "A",  points: 4.0 },
      { label: "A-", points: 3.7 },
      { label: "B+", points: 3.3 },
      { label: "B",  points: 3.0 },
      { label: "B-", points: 2.7 },
      { label: "C+", points: 2.3 },
      { label: "C",  points: 2.0 },
      { label: "C-", points: 1.7 },
      { label: "D+", points: 1.3 },
      { label: "D",  points: 1.0 },
      { label: "F",  points: 0.0 },
    ],
  },
  {
    id: "sa5",
    max: 5,
    grades: [
      { label: "A+", points: 5.0 },
      { label: "A",  points: 4.75 },
      { label: "B+", points: 4.5 },
      { label: "B",  points: 4.0 },
      { label: "C+", points: 3.5 },
      { label: "C",  points: 3.0 },
      { label: "D+", points: 2.5 },
      { label: "D",  points: 2.0 },
      { label: "F",  points: 1.0 },
    ],
  },
  {
    id: "sa4",
    max: 4,
    grades: [
      { label: "A+", points: 4.0 },
      { label: "A",  points: 3.75 },
      { label: "B+", points: 3.5 },
      { label: "B",  points: 3.0 },
      { label: "C+", points: 2.5 },
      { label: "C",  points: 2.0 },
      { label: "D+", points: 1.5 },
      { label: "D",  points: 1.0 },
      { label: "F",  points: 0.0 },
    ],
  },
  {
    id: "tr4",
    max: 4,
    grades: [
      { label: "AA", points: 4.0 },
      { label: "BA", points: 3.5 },
      { label: "BB", points: 3.0 },
      { label: "CB", points: 2.5 },
      { label: "CC", points: 2.0 },
      { label: "DC", points: 1.5 },
      { label: "DD", points: 1.0 },
      { label: "FD", points: 0.5 },
      { label: "FF", points: 0.0 },
    ],
  },
  {
    id: "kr45",
    max: 4.5,
    grades: [
      { label: "A+", points: 4.5 },
      { label: "A0", points: 4.0 },
      { label: "B+", points: 3.5 },
      { label: "B0", points: 3.0 },
      { label: "C+", points: 2.5 },
      { label: "C0", points: 2.0 },
      { label: "D+", points: 1.5 },
      { label: "D0", points: 1.0 },
      { label: "F",  points: 0.0 },
    ],
  },
  {
    id: "kr43",
    max: 4.3,
    grades: [
      { label: "A+", points: 4.3 },
      { label: "A",  points: 4.0 },
      { label: "A-", points: 3.7 },
      { label: "B+", points: 3.3 },
      { label: "B",  points: 3.0 },
      { label: "B-", points: 2.7 },
      { label: "C+", points: 2.3 },
      { label: "C",  points: 2.0 },
      { label: "C-", points: 1.7 },
      { label: "D+", points: 1.3 },
      { label: "D",  points: 1.0 },
      { label: "D-", points: 0.7 },
      { label: "F",  points: 0.0 },
    ],
  },
  {
    id: "in10",
    max: 10,
    grades: [
      { label: "O",  points: 10 },
      { label: "A+", points: 9 },
      { label: "A",  points: 8 },
      { label: "B+", points: 7 },
      { label: "B",  points: 6 },
      { label: "C",  points: 5 },
      { label: "P",  points: 4 },
      { label: "F",  points: 0 },
    ],
  },
  { id: "fr20",   max: 20,  numeric: true },
  { id: "pct100", max: 100, numeric: true },
];

// Find a scale by its id, for example getScale("sa5")
function getScale(id) {
  return SCALES.find((scale) => scale.id === id) || SCALES[0];
}

// Convert a GPA from one scale to another (approximate, by percentage).
// Example: 4.5 out of 5 = 90% → 3.6 out of 4
function convertGpa(gpa, fromScale, toScale) {
  return (gpa / fromScale.max) * toScale.max;
}

// Rating key based on how close the GPA is to the max.
// The words themselves ("Excellent"...) are in i18n.js
function ratingKey(gpa, scale) {
  const percent = (gpa / scale.max) * 100;
  if (percent >= 90) return "excellent";
  if (percent >= 80) return "veryGood";
  if (percent >= 70) return "good";
  if (percent >= 60) return "pass";
  return "fail";
}