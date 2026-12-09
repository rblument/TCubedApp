# TCubedApp - Documentation & Changelog

## 📖 Team Terminology & UI Decisions
To maintain consistency across frontend and backend development, the team has agreed on the following vocabulary and design patterns:
* **Container:** The terminology used for an individual work item (replacing Trello's "card").
* **Board:** The primary project workspace containing status columns.
* **Trash Bucket / Archive:** A designated UI drop-zone used for quick deletion or archiving of Containers.
* **Task ID Format:** Sequential, auto-incrementing identifiers formatted as `TP-XXX` (e.g., `TP-101`, `TP-102`).
* **Task States (Columns):** 
  * `To-Do`
  * `In Progress`
  * `Done`

## ⚙️ Functional Requirements
* **Authentication & Session:** Users authenticate against the `Account` table. The active user identifier is stored in `HttpSession` to persist across views and handle session termination via `/logout`.
* **Routing:** Upon successful login, users are redirected to the my tasks view (`/my-tasks`) before accessing the board dashboard (`/dashboard`).
* **Interactive UI:** Users can move Containers between status columns and into the Trash Bucket using native HTML5 drag-and-drop.
* **Modular View Architecture:** Global UI components (navigation bar, user profile dropdown) are centralized using Thymeleaf fragments, with presentation styling isolated in a shared stylesheet.
* **Cross-Platform Compatibility:** The project builds cleanly across macOS and Windows development environments using Maven profile overrides for local build targets.

---

## 📝 Changelog

### [Sprint 6] - Version 1.0 Release Polish, Landing Page, & Capstone Handoff

#### Added
* **Public Landing Page (`landing.html`, `AuthController.handleRoot`):** Added a public landing page featuring the hero catchphrase, stylized Kanban preview, session-aware CTAs, and feature overview.
* **Versioned Release Page (`whats-new.html`, `GET /whats-new`, `WebConfig`):** Added a public `/whats-new` release notes route excluded from authentication interception, introducing cohort-based versioning (`v1.0` Fall 2026 release & `v2.0` handoff roadmap).
* **Public Navigation Fragment (`fragments.html :: public-nav`):** Added a shared navigation fragment for unauthenticated visitors.
* **Capstone Onboarding Guide (`START_HERE.md`):** Created an onboarding and architectural handoff guide for the inheriting capstone cohort.

#### Changed & Enhanced
* **Global UI Reskin (`style.css`, `fragments.html`, `login.html`, `register.html`):** Adopted the Deep Navy (`#052849`), Electric Blue (`#0084FF`), Gold (`#FFC700`), and Cool Off-White (`#F8FAFC`) palette with the custom white TCubed SVG brand lockup header.
* **Iconography Upgrade:** Replaced UI emojis across templates and JS clients with crisp inline Lucide SVG icons (`folder-input`, `log-out`, `monitor-cog`, `square-pen`, `user-round-cog`, `user`).
* **Repository Documentation (`README.md`):** Updated `README.md` with full setup instructions, test commands, and handoff links.
* **Landing & Release Tests (`AuthControllerTest.java`):** Updated `AuthControllerTest.java` to verify `/` landing routing and `/whats-new` rendering.

#### Fixed
* **Edit Modal Button Alignment (`#taskEditModal`):** Standardized modal action button heights and baseline alignment in `#taskEditModal` (`Delete Task`, `Cancel`, `Save Changes`).
* **Responsive Board Grid (`.board`):** Converted `.board` on `/my-tasks` and `/dashboard` from fixed-width columns to a responsive 3-column CSS Grid, eliminating trailing whitespace.

### [Sprint 5] - Dynamic Assignee Selection, Account Settings, & Archive/Trash Lifecycle

#### Added
* **Dynamic Project-Member Assignee Dropdowns (`ProjectRepository.java`, `ProjectApiController.java`, `BoardController.java`, `dashboard.html`, `my-tasks.html`, `boardClient.js`):**
  * Added `ProjectRepository.getProjectMemberAccountsByProjectName` and `GET /api/projects/members/by-name` to supply authenticated project member accounts without exposing passwords or security answers.
  * Replaced free-text assignee inputs in task creation and edit modals with dynamic `<select>` dropdowns populated strictly from `PROJECT_MEMBER`, eliminating invalid assignee entries prior to submission.
* **Account Settings & Initials Avatar Badges (`Account.java`, `AccountRepository.java`, `AccountController.java`, `AuthController.java`, `WebConfig.java`, `fragments.html`, `settings.html`, `style.css`):**
  * Built a dedicated `/settings` management view secured by `AuthInterceptor`, allowing users to update profile names, student status, security questions/answers, and SHA-256 hashed passwords while keeping primary-key `UserId` emails read-only.
  * Added `Account.getInitials()` and session-synced circular initials avatar badges (e.g., `TM`, `OC`) in the top navigation bar and settings header with zero database schema modifications.
* **7-Day Trash Retention & Named Archive Folders (`ArchiveApiController.java`, `TaskRepository.java`, `TaskStatus.java`, `Task.java`, `dashboard.html`, `projects.html`, `boardClient.js`, `boardDragDrop.js`, `projectClient.js`, `style.css`):**
  * Added `ArchiveApiController` (`/api/workspace/trash`, `/api/workspace/archives`) and `TaskStatus.ARCHIVED` (mapping `BUCKET.Position >= 5`) to manage named archive folders (`Sprint 1`, `Sprint 2`, etc.) separately from active workflow columns (`1–3`) and Trash (`4`).
  * Implemented automatic 7-day Trash expiration (`purgeExpiredTrashTasks`) using `TASK.UpdatedAt`, a live Trash counter badge, and interactive modals for viewing, restoring, or permanently deleting trashed and archived tasks from both `/dashboard` and `/projects`.
  * Split the board footer into side-by-side Trash (7-day retention) and Archive Folder drop zones with an inline folder picker modal.

#### Fixed
* **Unassigned Task Default Override (`BoardController.java`, `boardClient.js`, `dashboard.html`, `my-tasks.html`):** Removed legacy fallback logic in `POST /api/tasks` that overwrote explicitly selected `"Unassigned"` tasks with the active session `userId`, ensuring `NULL` persists accurately and renders consistently as `Unassigned`.

### [Sprint 4] - Project Workspace Administration (UC-2), Task CRUD Modal, DB Seeding, & Automated Testing

#### Added
* **Automated Test Suite (`src/test/`):** Added JUnit test classes (`ProjectApiControllerTest`, `TaskApiControllerTest`, `ProjectRepositoryTest`, and `TaskRepositoryTest`) and updated `pom.xml` with test dependencies (PR #18).
* **Database Seeding & Documentation:** Added `database/SeedDB.sql` for unit-testing seed data and committed `docs/TCubed Software Requirements Specification.pdf` (PR #16).
* **Task Edit/Delete Modal CRUD:** Implemented full modal-based task editing and deletion across `TaskApiController.java`, `TaskRepository.java`, `boardClient.js`, `taskClient.js`, `dashboard.html`, and `my-tasks.html` (PR #17).
* **Toast Notification System:** Added unified toast notifications across the board and project management views (`style.css`, `boardClient.js`, `projectClient.js`, `dashboard.html`, `my-tasks.html`, `projects.html`) (PR #17).
* **Project Workspace Administration (UC-2):** Built out full project administration UI and backend endpoints across `ProjectApiController.java`, `ProjectRepository.java`, `projectClient.js`, and `projects.html` (PR #17).

#### Changed & Enhanced
* **Authentication & Schema Hardening:** Updated `AccountRepository.java` with SHA-256 password hashing and removed plaintext fallback. Updated `database/SetupDB.sql` (PR #16).
* **Task API Controller:** Expanded `TaskApiController.java` to support modal CRUD operations and automated API test coverage (PR #17, PR #18).
* **Test Directory Cleanup:** Corrected the repository test package directory path from `respository` to `repository` for `ProjectRepositoryTest` and `TaskRepositoryTest` (PR #18).

#### Fixed
* **Password Case Sensitivity:** Fixed case-insensitive password matching in `AccountRepository.java` so passwords are now enforced as case-sensitive (PR #16).
* **Seed Project Naming:** Aligned the seed project name in `database/SeedDB.sql` with `/dashboard` route expectations (PR #16).
* **My Tasks Assignee & Project Resolution:** Fixed assignee resolution in `BoardController.java` and project name handling in `TaskRepository.java` (PR #17).

### [Sprint 3] - Account Creation, Full-Stack Task Pipeline, & Unified Dashboard

#### Added
* `src/main/resources/templates/register.html`: Scaffolded full Account Creation UI (UC-1) with form validation.
* `src/main/resources/templates/my-tasks.html`: Implemented a unified personal dashboard displaying all tasks assigned to the active user across multiple projects.
* **REST API:** Created `POST /api/tasks` in `BoardController` to handle asynchronous task creation and database insertion.
* **Database Integration:** Implemented `createTask`, `updateTaskPosition`, and `getTasksByAssignee` in `TaskRepository`. Added an auto-initialization helper to guarantee required `PROJECT`, `BOARD`, and `BUCKET` hierarchies exist prior to task insertion.

#### Changed & Enhanced
* `AuthController`: Added `GET /register` and `POST /register` with validation logic. Redirected post-login routing from `/projects` to `/my-tasks`.
* `AccountRepository`: Implemented SHA-256 password hashing for new accounts, retaining hybrid fallback support for plaintext legacy seed accounts.
* `boardClient.js`: Added `createTask` fetch logic and dynamic DOM rendering (`appendTaskToBoard`) to update the Kanban board without page reloads.

#### Fixed
* **Cross-Project Data Bleed:** Modified `TaskRepository` to generate unique `BUCKET` IDs per project board rather than relying on global IDs (1-4), ensuring tasks remain isolated to their respective project workspaces.

### [Sprint 2] - Domain Alignment, REST API, & Session Security

#### Added
* `src/main/java/edu/regis/tcubed/TaskStatus.java`: Introduced strongly-typed Enum to map database bucket IDs (`1: To-Do`, `2: In Progress`, `3: Done`, `4: Trash`) to frontend display names, eliminating magic strings.
* `src/main/java/edu/regis/tcubed/AuthInterceptor.java` & `src/main/java/edu/regis/tcubed/WebConfig.java`: Implemented an `AuthInterceptor` and `WebConfig` for session-based route protection, redirecting unauthenticated users to the login page.
* `src/main/resources/static/js/api/boardClient.js`: Restructured frontend JavaScript API calls into a dedicated client file isolating asynchronous HTTP operations (`persistTaskMove`).

#### Changed & Enhanced
* `src/main/java/edu/regis/tcubed/Task.java`: Refactored the Task POJO to align strictly with the relational database schema (using integer IDs and tracking position).
* `src/main/java/edu/regis/tcubed/BoardController.java`:
  * Built a REST endpoint (`/api/tasks/{taskId}/move`) to handle asynchronous drag-and-drop persistence.
  * Updated mock data generation to use integer IDs for task, position, and bucket.
  * Captured `project` parameter in `showDashboard` and saved it to `HttpSession` as `activeProjectId`.
* `src/main/java/edu/regis/tcubed/TCubedApp.java`:
  * Mapped root URL `/` to redirect unauthenticated users to `/login`.
  * Updated `@GetMapping("/logout")` to accept `HttpServletRequest` and safely invalidate sessions using `request.getSession(false)`.
* `src/main/resources/templates/dashboard.html`:
  * Wired the frontend Trash bucket drop zone to update the task's bucket ID to 4, fulfilling UC-5 without hard-deleting records.
  * Added script import for `/js/api/boardClient.js`.
* `src/main/resources/templates/fragments.html`:
  * Fixed session state tracking for the 'Active Board' navigation link using `session.activeProjectId`.
  * Corrected 'Logout' navigation link to route to `@{/logout}`.
* **Documentation**: Backfilled comprehensive JavaDocs across all controllers and domain models (`BoardController`, `TCubedApp`, `Task`, `TaskStatus`, `AuthInterceptor`, `WebConfig`).

### [Sprint 1] - Initial Setup, UI Architecture & Prototyping

#### Added
* `src/main/resources/static/style.css`: Centralized global stylesheet managing the layout for the navigation bar, board columns, container cards, dropdown menus, and drop targets.
* `src/main/resources/templates/fragments.html`: Reusable Thymeleaf fragment (`top-nav`) featuring breadcrumb links, session-driven user profile display, and logout controls.
* `src/main/resources/templates/projects.html`: Project selection dashboard rendered post-authentication, integrated with the shared navigation fragment.
* `src/main/java/edu/regis/tcubed/BoardController.java`: Dedicated Spring MVC controller managing `/dashboard` routing and model attributes.
* `src/main/java/edu/regis/tcubed/Task.java`: Domain model POJO representing Containers (`taskId`, `title`, `description`, `status`, `assignee`).
* `CHANGELOG.md`: Established team repository documentation, terminology definitions, and progress tracking.

#### Changed
* `src/main/java/edu/regis/tcubed/TCubedApp.java`:
  * Updated `AuthController.handleLogin` to store authenticated user identity into `HttpSession`.
  * Changed post-login response from direct template rendering to a `redirect:/projects` flow.
  * Added `@GetMapping("/logout")` to invalidate active HTTP sessions and route back to login.
  * Decoupled dashboard view logic into `BoardController`.
* `src/main/resources/templates/dashboard.html`:
  * Integrated external stylesheet and injected `fragments.html` top navigation.
  * Refactored container columns to dynamically iterate over Java mock data using `th:each` and `th:if`.
  * Implemented HTML5 Drag-and-Drop API listeners (`dragstart`, `dragover`, `drop`) on container columns.
  * Added functional Trash Bucket drop zone to remove dragged DOM elements on drop.

#### Infrastructure & Backend (Team Synced)
* `pom.xml`: Integrated Java 17 and Spring Boot 3.2.0 properties, standard main class configuration, and the `windows-onedrive-fix` Maven build profile.
* `database/SetupDB.sql`: (In progress - Dylan) Relational schema design and ER diagram modeling for Task and Sprint persistence.
