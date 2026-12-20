# LABS Expo Quiz App

Interactive quiz and contest application developed for an industry exhibition. Participants answer quiz questions, submit their contact details and, when eligible, provide an open-ended response. A PHP backend processes submissions and stores them in a MySQL database.

![PHP](https://img.shields.io/badge/PHP-backend-777BB4?logo=php&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-frontend-F7DF1E?logo=javascript&logoColor=black)
![MySQL](https://img.shields.io/badge/MySQL-database-4479A1?logo=mysql&logoColor=white)

## Project overview

The application was created for an industry exhibition in collaboration with a product distributor. It gives exhibition visitors a straightforward way to take part in a product-themed contest, while providing the organizers with a digital process for collecting and reviewing eligible entries.

The implementation covers the participant-facing interface, communication with PHP endpoints, answer evaluation and database persistence. A small PHP admin panel lists entries that meet the contest's qualification criteria.

## Project structure

The application is deployed under `public_html/projects/quiz`. Public frontend assets are grouped separately from the PHP API and admin panel. Database configuration stays outside the web root in `private/private_quiz`.

```text
public_html/
└── projects/quiz/
    ├── index.html
    ├── assets/
    │   ├── css/
    │   ├── js/
    │   └── img/
    ├── api/
    └── admin_panel/
        ├── admin_panel.php
        └── admin_style.css

private/
└── private_quiz/
    ├── config.php
    └── config_admin.php
```

The page links to `regulamin.pdf` in the application root; include this file in the deployment.

The repository includes [`database/schema.sql`](./database/schema.sql) for creating the tables and [`database/seed.sql`](./database/seed.sql) for adding the quiz questions. Import the schema first, then the seed file. The seed contains quiz content only, no participant records.

## Local development

Start the PHP API separately, then point the frontend proxy at its base URL and start the frontend server. For example, in PowerShell:

```powershell
$env:QUIZ_API_TARGET = "http://127.0.0.1:8000/api"
npm start
```

The server intentionally has no production API default.

## Key features

- **Interactive quiz** — three closed questions loaded from the database.
- **Open-ended question** — shown to participants who answer all three closed questions correctly.
- **Participant registration** — collects first name, last name, email address and phone number, with required contest terms and privacy consent.
- **Answer validation and scoring** — PHP checks answers against the correct answers stored in the database.
- **Submission storage** — records participant details, consent, answers, open-ended response and score in MySQL.
- **Contest admin panel** — displays qualifying submissions with a full score and a non-empty open-ended response.

## Application workflow

1. **Load quiz** — the frontend requests the questions from the PHP API.
2. **Answer questions** — the participant completes the closed questions; the backend evaluates the answers.
3. **Provide an open response** — participants with a full score answer the additional open-ended question.
4. **Register** — the participant enters their contact details and accepts the contest terms and privacy policy.
5. **Process and save** — the PHP backend calculates the final score and stores the submission in MySQL.
6. **Review entries** — organizers can view qualifying submissions in the admin panel.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | HTML, CSS, JavaScript |
| Backend | PHP, PDO, MySQLi |
| Database | MySQL |
| Version control | Git |

## Screenshots

Application screenshots are not currently included in this repository.
