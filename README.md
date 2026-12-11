# TCubed (T³) — Task Tracking Tool

**TCubed — where your tasks are cubed into containers that keep your capstone team organized.**

Built by the **Fall 2026 Regis University CS 493 Senior Capstone** team (Oscar Castillo Saucedo, Thomas Wintenburg, Dylan Cassagnol) as **Version 1.0**.

> **Inheriting Capstone Team?** Start with **[`START_HERE.md`](START_HERE.md)** for your 5-minute onboarding guide, architecture gotchas, SRS alignment summary, and the `v2.0` handoff roadmap. See **[`CHANGELOG.md`](CHANGELOG.md)** for the full sprint-by-sprint history.

---

## Tech Stack

* **Language & Runtime:** Java 17
* **Backend Framework:** Spring Boot 3.2.0 (Spring MVC & REST APIs)
* **Templating & Frontend:** Thymeleaf, HTML5 Drag-and-Drop, Vanilla ES Modules, CSS Grid
* **Database:** MySQL 8.x / 9.x (`TCubedDB` via JDBC)
* **Testing:** JUnit 5 & Mockito (offline unit tests with mocked JDBC)

---

## Prerequisites

* **Java 17+** (JDK required to run the Maven Wrapper)
* **MySQL 8.x / 9.x** (local instance, or connection credentials for a remote MySQL database)
* **Maven:** No global install required — use the bundled Maven Wrapper (`./mvnw` on macOS/Linux, `.\mvnw.cmd` on Windows).

> **Branching Note for Incoming Team:** Pull from the `development` branch (`git checkout development && git pull origin development`) for the most current codebase; `main` holds stable release milestones.

---

## Quick Start (Local Development)

### 1. Initialize & Seed the Local MySQL Database

**Warning:** `SetupDB.sql` drops and recreates `TCubedDB`,
deleting existing data. `SeedDB.sql` deletes existing records
before loading sample data.

* Run these scripts only for fresh installations or intentional resets.
* Back up any important data before running either script.
* For existing databases, see the upgrade instructions in
  [`START_HERE.md`](START_HERE.md).

```bash
mysql -u root -p < database/SetupDB.sql
mysql -u root -p TCubedDB < database/SeedDB.sql
```

* **Seeded local test accounts:**
  * `test@regis.edu` / `TestP@ss`
  * `alison@regis.edu` / `AlisonP@ss1`
  * `bob@regis.edu` / `BobP@ss2`
  * `empty@regis.edu` / `EmptyP@ss3`

### 2. Configure database connection

The application provides the following local development defaults:

| Variable | Default Value |
| :--- | :--- |
| `DB_URL` | `jdbc:mysql://localhost:3306/TCubedDB` |
| `DB_USER` | `TCubedTs` |
| `DB_PASSWORD` | Must be explicitly configured |

All three values can be overridden through environment variables or JVM properties.

### 3. running TCubed locally!

**macOS / Linux:**

```bash
export DB_PASSWORD='TCubed2026'
./mvnw spring-boot:run
```

**Windows:**

```powershell
$env:DB_PASSWORD = "TCubed2026"
.\mvnw.cmd spring-boot:run
```

**Apache NetBeans:**

Configure `-DDB_PASSWORD=TCubed2026` in the application's JVM options, then run the project.

Provided credentials are intended for local dev only. Use actual db password if it differs from the default setup script.

Once started, open a browser and navigate to:

```text
http://localhost:8080
```
---

## Running Automated Tests

All unit tests mock JDBC (`DatabaseConnectionManager`) and run completely offline without needing MySQL running:

```bash
# macOS / Linux
./mvnw clean test

# Windows (PowerShell)
.\mvnw.cmd clean test
```

Test suites live under `src/test/java/edu/regis/tcubed/`:
* `controller/`: `AccountControllerTest`, `ArchiveApiControllerTest`, `AuthControllerTest`, `BoardControllerTest`, `ProjectApiControllerTest`, `TaskApiControllerTest`
* `repository/`: `AccountRepositoryTest`, `ProjectRepositoryTest`, `TaskRepositoryTest`
* `model/`: `AccountTest`, `TaskStatusTest`

---

## Windows Troubleshooting

* **`JAVA_HOME` not defined when running `.\mvnw.cmd`:** NetBeans uses its own bundled JDK without setting `JAVA_HOME` in Windows. Point `JAVA_HOME` to your JDK root folder (for example, `C:\Program Files\Apache NetBeans\jdk`) without `\bin`:
  ```powershell
  [System.Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Apache NetBeans\jdk", "User")
  ```
* **OneDrive build lock issues:** Use the `windows-onedrive-fix` Maven profile in `pom.xml` (`-Pwindows-onedrive-fix`) to redirect build output to `C:/NetBeansBuilds/TCubedApp/target`.

---

## Project Structure

```text
TCubedApp/
├── START_HERE.md                     # Onboarding & capstone handoff guide (v1.0 -> v2.0)
├── CHANGELOG.md                      # Team terminology, functional requirements, & sprint history
├── KNOWN_ISSUES.md                   # Security debt, architectural trade-offs, & test gaps
├── database/                         # SetupDB.sql (schema) and SeedDB.sql (seed data)
├── docs/                             # SRS PDF and database design diagrams
│   └── db_design/                    # ERDiagram.png and RelationSchema.png
├── src/main/java/edu/regis/tcubed/
│   ├── TCubedApp.java                # Spring Boot entry point
│   ├── config/                       # AuthInterceptor, WebConfig
│   ├── controller/                   # MVC views & REST API controllers
│   ├── model/                        # Account, Project, Task, TaskStatus
│   └── repository/                   # JDBC repositories & DatabaseConnectionManager
├── src/main/resources/
│   ├── static/css/style.css          # Global stylesheet & design tokens
│   ├── static/js/                    # API clients & drag-and-drop logic
│   └── templates/                    # Thymeleaf views (landing, whats-new, login, register, my-tasks, projects, dashboard, settings, fragments)
└── src/test/java/edu/regis/tcubed/   # Offline JUnit 5 & Mockito test suites
```

---

## Roadmap & Next Steps (v2.0)

Live web deployment has not been completed yet in v1.0. See **[`START_HERE.md`](START_HERE.md)** for the full `v2.0` handoff roadmap, including:
* Live web deployment and Docker containerization
* Hosted database migration (such as **Supabase (PostgreSQL)** or managed MySQL)
* Surrogate `AccountId` migration, SMTP verification/BCrypt upgrades, and multi-board expansion

---

## Documentation

| Document | Purpose |
| :--- | :--- |
| [`START_HERE.md`](START_HERE.md) | Developer onboarding, architecture gotchas, SRS traceability, and `v2.0` roadmap |
| [`CHANGELOG.md`](CHANGELOG.md) | Sprint-by-sprint history (Sprints 1–6), terminology, and functional requirements |
| [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md) | Security debt, architectural trade-offs, test gaps, and open functional bugs |
| [`docs/TCubed Software Requirements Specification.pdf`](docs/TCubed%20Software%20Requirements%20Specification.pdf) | Software Requirements Specification (SRS) |
| [`docs/db_design/ERDiagram.png`](docs/db_design/ERDiagram.png) & [`RelationSchema.png`](docs/db_design/RelationSchema.png) | Database entity-relationship diagram and relational schema |
