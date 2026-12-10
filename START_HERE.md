# START HERE — TCubed Capstone Handoff Guide (v1.0 → v2.0)

Welcome to **TCubed (T³)** — *where your tasks are cubed into containers that keep your capstone team organized.*

This guide is your starting point for running, understanding, and extending the codebase.

---

## 1. Welcome & Cohort Versioning Model

TCubed **Version 1.0** was built by the **Fall 2026 Regis University CS 493 Senior Capstone** team:
* **Oscar Castillo Saucedo**
* **Thomas Wintenburg**
* **Dylan Cassagnol**

### Cohort Versioning Convention
TCubed uses a **cohort-based major release model**:
* Each inheriting Regis University CS capstone group owns the next major release (`v2.0`, `v3.0`, etc.).
* When your cohort begins its release cycle, document your milestone on the public **What's New** page (`/whats-new` → [`src/main/resources/templates/whats-new.html`](src/main/resources/templates/whats-new.html)) and record sprint-by-sprint changes at the top of [`CHANGELOG.md`](CHANGELOG.md).

---

## 2. Quickstart: Running Locally in 5 Minutes

### Prerequisites
* **Java 17+** (JDK required to run the bundled Maven Wrapper)
* **Maven Wrapper (`./mvnw`)** on macOS/Linux or `.\mvnw.cmd` on Windows (no global Maven install required)
* **MySQL 8.x or 9.x** (local server running on port `3306`)

### Step 0: Clone & Pull the Latest Code
Before setting up the database or running the app, clone the repository and switch to the `development` branch to get the most up-to-date active code (`main` holds stable release milestones):
```bash
git checkout development && git pull origin development
```

### Step 1: Initialize and Seed the Local Database

***Warning:** SetupDB.sql drops and recreates the entire database. SeedDB.sql also deletes existing records before loading sample data. Back up any important data before running either script.

Run schema script first, then optionally load the development/QA seed data:

```bash
mysql -u root -p < database/SetupDB.sql
mysql -u root -p TCubedDB < database/SeedDB.sql
```

`SetupDB.sql` creates:
* `TCubedDB` database 
* 6-table relational schema
* local application user `'TCubedTs'@'localhost'` (password `TCubed2026`).

`SeedDB.sql` resets and populates deterministic test accounts, projects, boards, buckets, and tasks.

#### Upgrading an Existing Database - Fresh Installations do NOT require this step.

Developers using an older version of the database schema may encounter task creation or editing errors caused by a missing `Assignee` column in the `TASK` table.

Connect to MySQL as an administrator:

```bash
mysql -u root -p TCubedDB
```

Check current table structure:

```sql
DESCRIBE TASK;
```

If `Assignee` column is missing, run this in sql:

```sql
ALTER TABLE TASK
ADD COLUMN Assignee VARCHAR(256),
ADD CONSTRAINT fk_task_assignee
FOREIGN KEY (Assignee) REFERENCES ACCOUNT(UserId);
```

This will update your existing schema without deleting records. 
> Do not execute statement if the column already exists.

Latest `SetupDB.sql` already includes this column, so fresh installations do not require this update.


### Step 2: Configure and run app

`DatabaseConnectionManager` provides default local database connection settings:

- **Database URL:** `jdbc:mysql://localhost:3306/TCubedDB`
- **Database User:** `TCubedTs`
- **Database Password:** Must be explicitly configured.

Only `DB_PASSWORD` is required when using the default local db config

#### macOS / Linux

```bash
export DB_PASSWORD='TCubed2026'
./mvnw spring-boot:run
```

#### Windows

```powershell
$env:DB_PASSWORD = "TCubed2026"
.\mvnw.cmd spring-boot:run
```

#### Apache NetBeans

Open the `TCubedApp` project in Apache NetBeans. Configure the following JVM option for the application's run config:

```text
-DDB_PASSWORD=TCubed2026
```

Run project and navigate to `http://localhost:8080`.

The public landing page can load without database connectivity. 
Account registration, auth, and task management require an active MySQL connection.

### Step 3: Run the Offline Unit Test Suite
```bash
./mvnw clean test
```
All JUnit 5 and Mockito unit tests mock JDBC (`DatabaseConnectionManager`, `Connection`, `PreparedStatement`, `ResultSet`) and run completely **offline without needing MySQL running**.

### Step 4: Log In with Seeded Test Accounts
After running `database/SeedDB.sql`, you can log in with any of these local QA accounts:

| Email (`UserId`) | Password | Role / Purpose in Seed Data |
| :--- | :--- | :--- |
| `test@regis.edu` | `TestP@ss` | Active student (`Testy McTest`), member of Projects 1 & 3 |
| `alison@regis.edu` | `AlisonP@ss1` | Secondary student (`Alison Wonderland`), member of Project 1 |
| `bob@regis.edu` | `BobP@ss2` | Non-student user (`Bob Builder`), member of Projects 1 & 2 (isolation testing) |
| `empty@regis.edu` | `EmptyP@ss3` | Isolated user (`EmptyTest McEmpty`) with 0 projects & 0 tasks (empty-state testing) |

---

## 3. Codebase Map (Where to Look First)

| Layer / Directory | Key Files & Responsibilities |
| :--- | :--- |
| `database/` | `SetupDB.sql` (6-table schema: `ACCOUNT`, `PROJECT`, `PROJECT_MEMBER`, `BOARD`, `BUCKET`, `TASK`), `SeedDB.sql` (idempotent dev/QA seed data). |
| `docs/` | `TCubed Software Requirements Specification.pdf`, `db_design/ERDiagram.png`, `db_design/RelationSchema.png`. |
| `src/main/java/edu/regis/tcubed/config/` | `AuthInterceptor.java`, `WebConfig.java` (session route protection and public route exclusions: `/`, `/whats-new`, `/login`, `/register`, `/css/**`, `/js/**`). |
| `src/main/java/edu/regis/tcubed/controller/` | `AuthController` (`/`, `/whats-new`, `/login`, `/register`, `/logout`), `AccountController` (`/settings`, `/settings/profile`, `/settings/password`), `BoardController` (`/dashboard`, `/my-tasks`, `POST /api/tasks`, `PUT /api/tasks/{id}/move`), `ProjectController` (`/projects`), `ProjectApiController` (`/api/projects/**`), `TaskApiController` (`/api/tasks/**`), `ArchiveApiController` (`/api/workspace/**`). |
| `src/main/java/edu/regis/tcubed/repository/` | `DatabaseConnectionManager`, `AccountRepository`, `ProjectRepository`, `TaskRepository`. |
| `src/main/java/edu/regis/tcubed/model/` | `Account`, `Project`, `Task`, `TaskStatus`. |
| `src/main/resources/templates/` | `landing.html`, `whats-new.html`, `login.html`, `register.html`, `my-tasks.html`, `projects.html`, `dashboard.html`, `settings.html`, `fragments.html`. |
| `src/main/resources/static/` | `css/style.css` (design tokens: `#052849`, `#0084FF`, `#FFC700`, `#F8FAFC`), `js/boardDragDrop.js`, `js/api/boardClient.js`, `js/api/projectClient.js`, `js/api/taskClient.js`. |
| `src/test/java/edu/regis/tcubed/` | JUnit 5 & Mockito unit tests covering `controller/` (`AccountControllerTest`, `ArchiveApiControllerTest`, `AuthControllerTest`, `BoardControllerTest`, `ProjectApiControllerTest`, `TaskApiControllerTest`), `repository/` (`AccountRepositoryTest`, `ProjectRepositoryTest`, `TaskRepositoryTest`), and `model/` (`AccountTest`, `TaskStatusTest`). |

---

## 4. Architecture Gotchas & Key Design Decisions (Read Before Editing)

1. **Live MySQL vs. Fallback Mock Data:**
   The application reads from and writes to live MySQL (`TCubedDB`). The `mockTasks` list in `BoardController` is **strictly an offline fallback** used only if MySQL throws a `SQLException` when loading `/dashboard`. Do not treat `mockTasks` as primary data storage.
2. **Logical Bucket Positions vs. Auto-Increment `BucketId`:**
   Every project has its own `BOARD` and `BUCKET` rows in MySQL (`BucketId` is auto-incremented globally across all boards). Logical workflow positions (`BUCKET.Position`) are standardized as:
   * `1` = **To-Do**
   * `2` = **In Progress**
   * `3` = **Done**
   * `4` = **Trash** (7-day retention tracked via `TASK.UpdatedAt`)
   * `>= 5` = **Named Archive Folders** (`TaskStatus.ARCHIVED`)
   
   **Always query and resolve buckets by `bu.Position` scoped to the board/project — never hardcode `BucketId = 1..4`.**
3. **`ACCOUNT.UserId` Natural Key:**
   `ACCOUNT.UserId` stores the user's email address as the primary key and is referenced via foreign keys in `PROJECT_MEMBER.UserId` and `TASK.Assignee` without `ON UPDATE CASCADE`. Because changing it in place would break foreign key references, email is currently **read-only** on `/settings`.
4. **Git Workflow:**
   Keep active sprint work on feature branches merged into `development`, and merge tested release milestones into `main`.

> For additional security notes, technical debt, and build/environment caveats, see [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md).

---

## 5. SRS Alignment Summary (UC-1 through UC-5)

Traceability against [`docs/TCubed Software Requirements Specification.pdf`](docs/TCubed%20Software%20Requirements%20Specification.pdf):

| SRS Requirement | v1.0 Implementation Status | Where Implemented |
| :--- | :--- | :--- |
| **UC-1: Account Creation and Workspace Setup** | **Implemented.** Account registration with SHA-256 password hashing, login/logout session handling, and project creation linking `UserId` and `ProjectId` in `PROJECT_MEMBER`. (Note: registration creates the account and redirects to `/login`; projects are created on `/projects`.) | `AuthController`, `AccountRepository`, `ProjectApiController`, `ProjectRepository`, `register.html`, `projects.html` |
| **UC-2: Defining Boards and Status Buckets** | **Partially Implemented.** Auto-creates a default `BOARD` and standard `BUCKET` columns (`1–4`) per project plus custom named archive buckets (`Position >= 5`); multi-board switching and custom active workflow columns are deferred to v2.0. | `ProjectRepository`, `TaskRepository`, `ArchiveApiController`, `projects.html`, `dashboard.html` |
| **UC-3: Container Management (Creation & Editing)** | **Implemented.** Full task container creation, modal viewing/editing, deletion, and dynamic project-member assignee selection persisted to `TASK`. | `BoardController`, `TaskApiController`, `TaskRepository`, `boardClient.js`, `taskClient.js`, `dashboard.html`, `my-tasks.html` |
| **UC-4: Drag-and-Drop Repositioning** | **Implemented (with v2.0 polish items).** HTML5 drag-and-drop moves containers across workflow buckets and persists `BucketId` and `Position` via `PUT /api/tasks/{id}/move`; full sibling re-indexing and UI rollback on error remain in the v2.0 roadmap. | `boardDragDrop.js`, `boardClient.js`, `BoardController`, `TaskRepository` |
| **UC-5: Moving Containers to Trash/Archive** | **Implemented.** Drag-and-drop and modal actions move tasks into Trash (`Position = 4`, 7-day automatic purge via `TASK.UpdatedAt`) or named Archive Folders (`Position >= 5`), with restore and permanent delete support. | `ArchiveApiController`, `TaskRepository`, `boardDragDrop.js`, `boardClient.js`, `projectClient.js`, `dashboard.html`, `projects.html` |
| **Section 3.5: Logical Database Requirements** | **Implemented.** Enforces the 6-table relational hierarchy (`ACCOUNT`, `PROJECT`, `PROJECT_MEMBER`, `BOARD`, `BUCKET`, `TASK`) via foreign keys in `database/SetupDB.sql`, with ordered/transactional cleanup in repository deletes. | `database/SetupDB.sql`, `ProjectRepository`, `TaskRepository` |
| **Section 3.7: Security** | **Partially Implemented.** `AuthInterceptor` protects authenticated routes; `ProjectRepository` and `*ForMember` methods in `TaskRepository` verify `PROJECT_MEMBER` access. Some board/archive endpoints still rely on session-only checks without repository-level membership validation (see `KNOWN_ISSUES.md`). | `AuthInterceptor`, `WebConfig`, `ProjectRepository`, `TaskRepository` |

---

## 6. Recommended Roadmap for Version 2.0 (Next Capstone Team)

1. **Schema Migration (`AccountId` Surrogate Key):**
   Introduce an auto-increment surrogate primary key (`AccountId`) on `ACCOUNT` and update `PROJECT_MEMBER` and `TASK.Assignee` foreign keys so users can safely update their login email address in `/settings`.
2. **Authentication & Verification Upgrades:**
   Add SMTP-based email verification on registration, self-service password reset using security questions or email tokens, and upgrade password/recovery-answer hashing from unsalted SHA-256 to **BCrypt** (`Spring Security` / `spring-security-crypto`).
3. **Media & Profile Storage:**
   Add persistent profile picture uploads (object storage such as S3 or database BLOB storage) alongside the current dynamic initials avatar fallback (`Account.getInitials()`).
4. **Board Expansion (Full UC-2 & UC-4 Polish):**
   Support creating and switching between multiple boards per project, customizing active workflow columns beyond `To-Do` / `In Progress` / `Done`, performing full sibling `Position` re-indexing on drag-and-drop, and adding optimistic UI rollback if `PUT /api/tasks/{id}/move` fails.
5. **Hosted Database Migration, Cloud Deployment & CI/CD (Primary v2.0 Objective):**
   **Live web deployment has not been completed yet** in v1.0 and is a primary objective for the v2.0 cohort. Migrate from local MySQL to a hosted database platform such as **Supabase (PostgreSQL)** or managed MySQL (e.g., Aiven), and containerize and deploy the Spring Boot app to a cloud host (e.g., **Koyeb** or **Render**) alongside a **GitHub Actions** workflow running `./mvnw clean test` on every pull request. *(Note: migrating to Supabase/PostgreSQL will require swapping the MySQL JDBC driver in `pom.xml` to PostgreSQL and adjusting minor MySQL-specific SQL syntax such as `AUTO_INCREMENT` and `DATE_SUB`.)*

---

## 7. Team Communication & Discord Server Handoff

The v1.0 cohort maintains a **TCubed Capstone Discord server** containing archived Fall 2026 sprint history, design discussions, and starter channels prepared for the v2.0 team.

* To join and complete the **Discord Server Ownership transfer**, contact **Professor Blumenthal** or the **v1.0 team leads** to receive a private server invite.
