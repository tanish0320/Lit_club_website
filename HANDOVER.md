# NHCE Literary Club — Technical Handover & Deployment Guide

> **Official Web Platform for New Horizon College of Engineering Literary Club**  
> *Zine, Debate, Spoken Word, MUN, Flagship Fest (Initium), and Campus Rhetoric Collective*

---

## Table of Contents
1. [Tech Stack Overview](#1-tech-stack-overview)
2. [Repository & Architecture Structure](#2-repository--architecture-structure)
3. [Default Credentials & Authentication](#3-default-credentials--authentication)
4. [Deployment on AWS (EC2 / Lightsail) via Docker](#4-deployment-on-aws-ec2--lightsail-via-docker)
5. [Nginx Reverse Proxy & SSL (HTTPS) Configuration](#5-nginx-reverse-proxy--ssl-https-configuration)
6. [Data Persistence & Backup Strategy](#6-data-persistence--backup-strategy)
7. [Admin Control Panel & Content Workflows](#7-admin-control-panel--content-workflows)
8. [Wordplay Engine & Leaderboard Rules](#8-wordplay-engine--leaderboard-rules)
9. [Operational Commands & Troubleshooting](#9-operational-commands--troubleshooting)

---

## 1. Tech Stack Overview

### Frontend
- **Framework**: [React 19](https://react.dev/) (Single Page Application architecture)
- **Routing**: [React Router v7](https://reactrouter.com/) (Browser routing with wildcard fallback)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with `@tailwindcss/vite`
- **Design System**: Neo-Brutalist / Editorial Literary Zine (bold high-contrast borders `#111111`, paper palette `#FAF3E0` and `#EBDCBF`, vivid archival accents `#E53A27`, `#00B4E6`, `#FF4D97`, `#F5B800`)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Smooth Interaction & Animation**: [Lenis](https://lenis.darkroom.engineering/) and [GSAP](https://gsap.com/)
- **Bundler / Build Tool**: [Vite 8](https://vitejs.dev/)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (LTS v20+ recommended)
- **Framework**: [Express 5](https://expressjs.com/) (`express` v5.2)
- **Database Engine**: [SQLite3](https://www.sqlite.org/) via asynchronous wrapper (`server/db/index.js`)
- **Authentication**: Stateless JSON Web Tokens (`jsonwebtoken`) + [bcryptjs](https://github.com/dcodeIO/bcrypt.js) password hashing (10 salt rounds)
- **Media Ingestion**: [Multer](https://github.com/expressjs/multer) for event posters, photo albums, and PDF event dossiers
- **CORS & Cookies**: Enabled with cookie-parser for cross-origin and same-origin token handling

### Infrastructure & Containerization
- **Containerization**: Multi-stage production `Dockerfile` (Node 24 Trixie)
- **Orchestration**: `docker-compose.yml` with host volume mapping for persistent state
- **Production Asset Serving**: Express serves compiled `/dist` frontend assets directly in production, eliminating the need for a separate Node runtime for frontend hosting

---

## 2. Repository & Architecture Structure

```
Lit_club_website/
├── Dockerfile                  # Multi-stage production container build
├── docker-compose.yml          # Container orchestration with volume mounts
├── .dockerignore               # Build exclusion rules
├── package.json                # Dependencies and run scripts
├── vite.config.mjs             # Vite configuration with proxy settings
├── index.html                  # Client root HTML template
├── data/
│   └── app.sqlite              # Primary SQLite database file (Persistent)
├── public/
│   ├── favicon.svg
│   └── uploads/                # User & Admin media storage (Persistent)
│       ├── club-logo.png       # Official top-left club emblem
│       ├── gallery/            # Extracted photos & event scrapbooks
│       ├── *.pdf               # Official event reports (Turncoat, Traitors, etc.)
│       └── *-poster.png        # In-frame promotional event artwork
├── server/
│   ├── index.js                # Main Express server entrypoint & static server
│   ├── db/
│   │   ├── index.js            # SQLite async query helper (query, getOne, execute)
│   │   ├── schema.sql          # Base relational database schema
│   │   └── seed.js             # Initial schema & user setup script
│   ├── middleware/
│   │   ├── auth.js             # JWT bearer verification & role gatekeeper
│   │   └── audit.js            # Audit logger for all administrative changes
│   └── routes/                 # Modular REST API endpoints
│       ├── auth.js             # /api/auth (Login, Verify, Register)
│       ├── events.js           # /api/events (Campus event wall, filters, dossiers)
│       ├── committee.js        # /api/committee (Committee directory across tenures)
│       ├── achievements.js     # /api/achievements (Inter-college awards & PDF reports)
│       ├── initium.js          # /api/initium (Flagship fest carnival details)
│       ├── nhmun.js            # /api/nhmun (MUN secretariat & committee matrix)
│       ├── gallery.js          # /api/gallery (Albums and photo scrapbook)
│       ├── media.js            # /api/media (File upload & asset management)
│       ├── homepage.js         # /api/homepage (Manifesto, hero stats, dispatch)
│       ├── announcements.js    # /api/announcements (Marquee broadcasts)
│       ├── auditLog.js         # /api/audit-logs (Admin change provenance logs)
│       └── wordplay.js         # /api/wordplay (Daily 5-letter game & USN leaderboard)
└── src/
    ├── main.jsx                # React DOM render entry
    ├── App.jsx                 # Routing table & top-level layout wrapper
    ├── components/             # Reusable UI widgets (Header, Footer, PosterWall, etc.)
    ├── pages/                  # Public route views (HomePage, EventsPage, WordplayPage, etc.)
    ├── admin/                  # Administrative CRUD control pages (/admin/*)
    ├── context/                # AuthContext (login state) & ToastContext (notifications)
    └── utils/
        └── api.js              # Centralized fetch wrapper with automatic JWT injection
```

---

## 3. Default Credentials & Authentication

Administrative access is gated behind JWT authentication. Roles supported: `ADMIN` and `EDITOR`.

| Portal URL | Email | Role |
| :--- | :--- | :--- |
| `https://<domain>/admin` | `admin@nhce.edu` | **ADMIN** (Full CRUD + Audit Logs) |
| `https://<domain>/admin` | `editor@nhce.edu` | **EDITOR** (Content management) |

> [!IMPORTANT]
> **Passwords are never stored in this repository.** On a new database, `node server/db/seed.js` creates both accounts using `ADMIN_PASSWORD` / `EDITOR_PASSWORD` from `.env`, or prints random passwords once if those are empty.

---

## 4. Deployment on AWS (EC2 / Lightsail) via Docker

### Recommended AWS Instance
- **AWS Lightsail**: 2 GB RAM / 1 vCPU ($10/mo) or 4 GB RAM ($20/mo) — *Easiest option*
- **AWS EC2**: `t3.small` or `t3.medium` running **Ubuntu 24.04 LTS** or **Ubuntu 22.04 LTS**
- **Storage**: Minimum 20 GB gp3 SSD (to store event photos and PDF reports)
- **Security Group (Firewall)**:
  - Port `22` (SSH) — Restricted to your IP
  - Port `80` (HTTP) — Public `0.0.0.0/0`
  - Port `443` (HTTPS) — Public `0.0.0.0/0`

---

### Step 1: Install Docker & Docker Compose on AWS Ubuntu
SSH into your AWS instance:
```bash
ssh -i "your-key.pem" ubuntu@your-instance-ip
```

Run the following commands to install Docker Engine and Docker Compose plugin:
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install prerequisite packages
sudo apt install -y ca-certificates curl gnupg lsb-release unzip

# Add Docker's official GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up Docker repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker CE, CLI, and Compose plugin
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Allow current user to run Docker without sudo
sudo usermod -aG docker $USER
newgrp docker
```

---

### Step 2: Transfer and Extract the Project Archive
From your local machine, copy the ZIP file to your server:
```bash
scp -i "your-key.pem" Lit_club_website.zip ubuntu@your-instance-ip:/home/ubuntu/
```

On your AWS instance:
```bash
cd /home/ubuntu
unzip Lit_club_website.zip -d Lit_club_website
cd Lit_club_website
```

Ensure the directories for persistent volumes exist and have proper read/write permissions:
```bash
mkdir -p data public/uploads/gallery
chmod -R 775 data public/uploads
```

---

### Step 3: Configure Environment Variables
Create an `.env` file in the project root:
```bash
cat << 'EOF' > .env
NODE_ENV=production
PORT=5000
BASE_PATH=/extra-curricular/literary-club
JWT_SECRET=<paste the output of: openssl rand -hex 48>
DATA_DIR=/path/outside/the/repo/data
UPLOADS_DIR=/path/outside/the/repo/uploads
EOF
```

---

### Step 4: Build and Start the Application Container
Execute Docker Compose:
```bash
docker compose up -d --build
```

Verify that the container is healthy and running:
```bash
docker compose ps
docker compose logs -f
```

You should see:
```
NHCE Literary Club Backend Server listening on port 5000
```

---

## 5. Nginx Reverse Proxy & SSL (HTTPS) Configuration

To serve the application on standard port 80/443 with a custom domain (e.g. `litclubnhce.com`) and automated SSL renewal:

### Step 1: Install Nginx & Certbot
```bash
sudo apt install -y nginx certbot python3-certbot-nginx
```

### Step 2: Configure Nginx Site Block
Create a new configuration file:
```bash
sudo nano /etc/nginx/sites-available/litclub.conf
```

Paste the following block (replace `yourdomain.com` with your actual domain):
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Allow large uploads for event report PDFs and high-resolution posters
    client_max_body_size 50M;

    # Gzip compression for static performance
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the configuration and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/litclub.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Step 3: Install Free SSL Certificate (Let's Encrypt)
Run Certbot:
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
Select the option to automatically redirect all HTTP traffic to HTTPS. Certbot automatically installs a systemd timer for auto-renewal.

---

## 6. Data Persistence & Backup Strategy

All mutable state in this application resides in two host-mapped directories:
1. `data/app.sqlite` — The complete SQLite relational database.
2. `public/uploads/` — All media posters, PDF documents, and photo gallery uploads.

These directories are declared as volumes in `docker-compose.yml`:
```yaml
volumes:
  - ${DATA_DIR:-./data}:/app/data
  - ${UPLOADS_DIR:-./public/uploads}:/app/public/uploads
```
The database is not stored in Git. On the server, set `DATA_DIR` and `UPLOADS_DIR` in `.env` to folders outside the Git checkout, and back up those folders (adjust the script below).
Even if the Docker container is destroyed, upgraded, or rebuilt, **no data is ever lost**.

### Automated Daily Backup Script
Create a backup directory and automated backup script on the AWS server:
```bash
mkdir -p /home/ubuntu/backups

cat << 'EOF' > /home/ubuntu/backup.sh
#!/bin/bash
DATE=$(date +%Y-%m-%d_%H%M%S)
BACKUP_DIR="/home/ubuntu/backups"
APP_DIR="/home/ubuntu/Lit_club_website"

# Create compressed tarball of SQLite DB and uploads
tar -czf "$BACKUP_DIR/backup_$DATE.tar.gz" -C "$APP_DIR" data public/uploads

# Keep only the last 14 days of backups
find "$BACKUP_DIR" -type f -name "*.tar.gz" -mtime +14 -delete
EOF

chmod +x /home/ubuntu/backup.sh
```

Add to cron (`crontab -e`) to run automatically every night at 02:00 AM:
```cron
0 2 * * * /home/ubuntu/backup.sh > /dev/null 2>&1
```

---

## 7. Admin Control Panel & Content Workflows

Access the dashboard at `https://yourdomain.com/admin`.

### Key Features Available in `/admin`:
1. **Events & Posters Wall** (`/admin/events`):
   - Add new campus events with title, dates, venue, category, and prize pools.
   - Upload high-resolution posters (automatically framed in standard portrait aspect ratio on the user page).
   - Upload official PDF Event Reports (renders a prominent "DOWNLOAD EVENT REPORT PDF" button on the user event modal).
   - Set events as Active or Archive past years.
2. **Committee Directory** (`/admin/committee`):
   - Manage executive committee members across current and archived academic tenures, roles, departments, bios, and social links.
3. **Achievements Showcase** (`/admin/achievements`):
   - Manage inter-college awards, trophies, recipient lists, photos, and downloadable achievement PDF reports.
4. **Initium Carnival** (`/admin/initium`):
   - Update flagship editions, headline artists, event categories, and total prize pool (currently set to **₹1 Lakh**).
5. **NHMUN Diplomatic Wing** (`/admin/nhmun`):
   - Update Secretariat members, UN committees (DISEC, UNSC, etc.), and country matrix guidelines.
6. **Wordplay Management** (`/admin/wordplay`):
   - Schedule upcoming daily words, view dictionary definitions, and monitor wordsmith solve counts.
7. **Photo Gallery Scrapbook** (`/admin/gallery` & `/admin/media`):
   - Create photo albums and upload event photos in batch.
8. **Audit Provenance** (`/admin/audit-log`):
   - Inspect every administrative edit, deletion, or creation with timestamp, administrator ID, and exact action details.

---

## 8. Wordplay Engine & Leaderboard Rules

- **Word Rules**: 5-letter English dictionary words verified using letter evaluation algorithms (`correct` = green/cyan `#00B4E6`, `present` = pink `#FF4D97`, `absent` = dark `#111111`).
- **Identity Enforcement**: Before any player can enter a guess or start the timer, they must submit:
  1. **Full Name** (e.g. *Mahin Kalra*)
  2. **College USN** (e.g. *1NH25AI011-T*)
- **Leaderboard Sync**: Solves automatically submit to the SQLite `word_games` table. The live rankings display the player's name, USN badge, attempts count (1–6), and solve time.
- **Queuing Words**: All mock wordplay rows have been purged. Admins can queue new words at `/admin/wordplay` with a target calendar date. If no word is scheduled for a given date, the page displays a clean *"Next Dispatch Pending"* announcement without crashing.

---

## 9. Operational Commands & Troubleshooting

### Check Status & Container Logs
```bash
cd /home/ubuntu/Lit_club_website
docker compose ps
docker compose logs -f --tail=100
```

### Restart Service
```bash
docker compose restart
```

### Apply Code Changes / Diffs
If you update code files on the server:
```bash
docker compose up -d --build
```

### Inspect SQLite Database Directly
```bash
# Verify SQLite table row counts
docker compose exec app node -e "
  const sqlite3 = require('sqlite3').verbose();
  const db = new sqlite3.Database('data/app.sqlite');
  ['events', 'committee_members', 'initium_editions', 'daily_words', 'word_games'].forEach(t => {
    db.get('SELECT COUNT(*) as c FROM ' + t, (err, row) => console.log(t + ':', row ? row.c : err));
  });
"
```

### Reset or Seed Admin Users If Locked Out
```bash
docker compose exec app node server/db/seed.js
```

---

*Document compiled and verified for production deployment — NHCE Literary Club 2026.*
