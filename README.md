# 3D Reaction Timer ⏱️

A high-precision, interactive reaction time tester built to demonstrate proficiency in vanilla JavaScript, modern web performance APIs, and 3D graphics rendering.

## 🎯 Overview

This project measures human reflex speed using a visual stimulus. Unlike standard web timers that rely on `setTimeout` (which can be throttled by browsers), this application leverages the `performance.now()` API inside a `requestAnimationFrame` loop to guarantee microsecond accuracy. 

The visual feedback is powered by **Three.js**, transitioning 3D geometries seamlessly based on the application's state machine, proving that accurate logic can run concurrently with a 60fps+ rendering loop.

## ✨ Features

- **Microsecond Precision:** Utilizes `performance.now()` for true timing accuracy.
- **3D Visual Stimulus:** Animated Three.js shapes (Torus, Sphere, Icosahedron) dictate game states.
- **Zero Latency Input:** Uses `pointerdown` events to eliminate the native 300ms mobile click delay.
- **State Management:** A custom JavaScript state machine (Idle, Waiting, Ready, Result, False Start).
- **Session Analytics:** Tracks attempts, best time, and average time entirely in memory.
- **Responsive & Accessible:** Fully responsive layout with keyboard support (Space/Enter).

## 🛠️ Tech Stack

- **Frontend:** HTML5, Vanilla JavaScript (ES6+)
- **Styling:** Tailwind CSS (via CDN for simplicity)
- **3D Rendering:** Three.js
- **Architecture:** Zero-dependency vanilla implementation (no frameworks like React or Vue).

## 🚀 How to Run Locally

Since this project consists of static files without server-side dependencies, running it is incredibly simple:

1. Clone the repository:
   ```bash
   git clone [https://github.com/giorgosp33/reaction-timer-3d.git](https://github.com/giorgosp33/reaction-timer-3d.git)