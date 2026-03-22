# 🛰️ GuardianSync: High-Fidelity Disaster Management System

**GuardianSync** is a synchronized, three-tier tactical command and control platform designed to bridge the communication gap between citizens, responders, and administrators during natural disasters. By utilizing real-time data streaming and role-based access control (RBAC), the system ensures that SOS signals are transformed into actionable rescue missions with zero latency.


### 🚀 The Mission (Problem Statement)
During large-scale crises, information fragmentation leads to delayed response times. Citizens often lack verified safety data, while rescue teams struggle to prioritize distress signals without precise geospatial coordinates. GuardianSync provides a **Single Source of Truth** for all stakeholders.

## 🏗️ Technical Architecture

### 1. Citizen Safety Portal (Civilian Node)
*Focus: Personal Safety & Rapid Reporting*
* **🚨 SOS Pulse:** One-tap emergency broadcast utilizing the Geolocation API to transmit precise GPS coordinates to the command center.
* **🛰️ Safe Zone Radar:** Proximity-based navigation to verified relief centers and hospitals using the **Haversine Formula**.
* **📡 Live Hazard Feed:** A real-time, verified ticker of alerts to steer civilians away from active danger zones.
* **🤝 Volunteer Enrollment:** A specialized onboarding flow for citizens to register skill sets for auxiliary support.

### 2. Responder Field Interface (Tactical Node)
*Focus: Deployment & Mission Execution*
* **📋 Mission Control Feed:** A live stream of incoming incidents categorized by type (Medical, Fire, Flood) and severity.
* **⚙️ State-Driven Tasking:** A workflow manager to update mission states (**Pending ➔ Dispatched ➔ On-Site ➔ Resolved**) with instant feedback to the citizen.
* **🗺️ Sector Map:** Leaflet-based radar view for visual situational awareness of distress signals within the officer’s sector.

### 3. Admin Strategic Command (Command Node)
*Focus: High-Level Oversight & Resource Allocation*
* **📢 Global Broadcast:** Authority to push system-wide verified alerts to prevent the spread of misinformation.
* **👥 Officer Management:** Real-time monitoring of responder activity and regional deployment.
* **📊 Strategic Analytics:** Oversight of the Firestore-backed database to monitor disaster trends and resource depletion.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js, Vite, Tailwind CSS, Lucide Icons |
| **Backend** | Spring Boot (Java), REST APIs |
| **Database** | Firebase Firestore (Real-time NoSQL) |
| **Authentication** | Firebase Auth (Role-Based) |
| **Maps/Geospatial** | Leaflet.js, OpenStreetMap |

---

## ⚙️ Installation & Setup

### Prerequisites
* Node.js (v18+)
* JDK 17
* Maven 3.8+

### 1. Backend Setup (Spring Boot)
```bash
cd demo
mvn clean install
mvn spring-boot:run