<div align="center">
  <img src="https://raw.githubusercontent.com/SachinChandra2022/niftron-frontend/main/public/logo.png" alt="NIFTRON Logo" width="120" />
  <h1 align="center">NIFTRON</h1>
  <p align="center">
    An AI-powered web application for generating stock recommendations for India's NIFTY 50 index, built with a modern Python and Vue.js stack.
  </p>
</div>

<div align="center">
  <!-- IMPORTANT: Replace these badge links with your actual ones! -->
  <!-- Vercel Deployment -->
  <a href="https://niftron-frontend.vercel.app/">
    <img src="https://therealsujitk-vercel-badge.vercel.app/?app=niftron-frontend&style=for-the-badge" alt="Vercel Frontend Deployment">
  </a>
  <!-- Render Deployment -->
  <a href="https://niftron-backend.onrender.com/docs">
    <img src="https://render.com/images/buttons/deploy-to-render-button.svg" alt="Render Backend Deployment">
  </a>
</div>

<br/>

<p align="center">
  <a href="#-key-features">Key Features</a> •
  <a href="#-live-demo">Live Demo</a> •
  <a href="#-visual-showcase">Showcase</a> •
  <a href="#-tech-stack--architecture">Tech Stack</a> •
  <a href="#-local-development">Local Development</a> •
  <a href="#-deployment">Deployment</a>
</p>

---

## 🚀 Key Features

*   **Dual Recommendation Models:** Implements two distinct strategies:
    *   🧠 **Learned Ensemble Model (LEM):** A machine learning model that learns from historical data patterns.
    *   ⚙️ **Simple Heuristic Engine (SHE):** A rule-based model applying financial best practices.
*   **Interactive Performance Dashboard:** Visualizes backtest results with dynamic, theme-aware charts for Equity Curve and Drawdown analysis.
*   **Full Containerization:** Uses **Docker** and **Docker Compose** for a reproducible and isolated local development environment for the backend and Airflow.
*   **Automated Data Pipelines:** Leverages **Apache Airflow** to schedule and orchestrate the daily tasks of data ingestion, processing, and analysis.
*   **AI-Powered Chatbot:** A conversational interface to interact with and learn about the project.
*   **Sleek, Modern UI:** A fully responsive frontend built with **Vue.js**, featuring a seamless fade-on-scroll hero and a persistent light/dark theme switcher.

## 🌐 Live Demo

Experience the live application deployed on Vercel and Render.

*   **Frontend (Vercel):** [**niftron-frontend.vercel.app**](https://niftron-frontend.vercel.app/)
*   **Backend API Docs (Render):** [**niftron-backend.onrender.com/docs**](https://niftron-backend.onrender.com/docs)

---

## ✨ Visual Showcase

<details>
<summary><strong>Click to view application screenshots</strong></summary>
<br/>
<em>The main dashboard, showcasing the top 5 recommendations in both light and dark modes.</em>
<p align="center">
  <!-- IMPORTANT: Replace these with direct links to your own screenshots! -->
  <img src="https://i.imgur.com/your-light-mode-screenshot.png" alt="Dashboard Light Mode" width="48%">
  <img src="https://i.imgur.com/your-dark-mode-screenshot.png" alt="Dashboard Dark Mode" width="48%">
</p>
<br/>
<em>The performance analysis page with interactive charts and 3D tilt-on-hover cards.</em>
<p align="center">
  <img src="https://i.imgur.com/your-performance-page-screenshot.png" alt="Performance Page" width="80%">
</p>
</details>

---

## 🛠️ Tech Stack & Architecture

This project utilizes a modern, decoupled architecture with a clear separation of concerns between the frontend, backend, and data processing layers.

**`Frontend (Vercel) -> Backend API (Render) -> Cloud Database (NeonDB)`**
**`Local Machine -> Apache Airflow (Docker) -> Cloud Database (NeonDB)`**

<details>
<summary><strong>Click to expand the full technology list</strong></summary>
<br/>

| Category      | Technology / Library                                       |
|---------------|------------------------------------------------------------|
| **Frontend**  | `Vue.js 3` (Composition API), `Vue Router`, `Chart.js`     |
| **Backend**   | `Python 3.10+`, `FastAPI`, `Uvicorn`                         |
| **Data**      | `Pandas`, `scikit-learn`, `NeonDB` (Cloud PostgreSQL)        |
| **Orchestration** | `Apache Airflow`                                           |
| **DevOps**    | `Docker`, `Docker Compose`                                   |
| **Deployment**| `Vercel` (Frontend), `Render` (Backend)                      |

</details>

## ⚙️ Local Development Setup

To run the backend and the Airflow scheduling environment on your local machine, follow these steps.

### Prerequisites
*   [Git](https://git-scm.com/)
*   [Docker](https://www.docker.com/products/docker-desktop/) & [Docker Compose](https://docs.docker.com/compose/)

### Setup Steps

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/SachinChandra2022/niftron-backend.git
    cd niftron-backend
    ```

2.  **Create an environment file:**
    Create a file named `.env` in the root of the project and add your cloud database connection string.
    ```env
    # .env
    DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
    ```

3.  **Build and run the containers:**
    This single command will build the Docker images and start the FastAPI API, Apache Airflow (Webserver, Scheduler, Worker), and Redis containers.
    ```bash
    docker-compose up --build
    ```
    *   Use `docker-compose up --build -d` to run in detached mode.

4.  **Access the services:**
    *   🚀 **FastAPI Backend API:** [http://localhost:8001/docs](http://localhost:8001/docs)
    *   💨 **Apache Airflow UI:** [http://localhost:8080](http://localhost:8080) (Login: `admin` / `admin`)

---

## ☁️ Deployment

*   The **Vue.js Frontend** is deployed on **Vercel**, configured to watch the `niftron-frontend` sub-directory. A CI/CD pipeline automatically builds and deploys the site on every push to the `main` branch.
*   The **FastAPI Backend** is deployed as a Docker container on **Render**. The service is connected to the same GitHub repository and also auto-deploys on push.

## 📄 License

This project is licensed under the Apache License 2.0. See the [LICENSE](LICENSE) file for details.
---

<div align="center">
  Made with ❤️ by Sachin Chandra
</div>
