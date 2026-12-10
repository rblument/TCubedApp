# Known Issues & Handoff Notes

This document tracks known security debt, architectural trade-offs, build/environment gotchas, and open functional bugs.

---

## 1. Security Debt 

* **Unsalted SHA-256 Password Hashing (`src/main/java/edu/regis/tcubed/repository/AccountRepository.java`):**
  New account passwords are hashed using SHA-256 rather than a salted, adaptive password-hashing algorithm.
  * *Recommendation:* Migrate to BCrypt (e.g., `spring-security-crypto`) with per-user salts.
* **Plaintext Security Question Answers (`AccountRepository.java`):**
  `createAccount` hashes `Password`, but stores the security recovery `Answer` in plaintext in the `ACCOUNT` table.
  * *Recommendation:* Normalize and hash recovery answers before persisting them.
* **Documented Local Database Credentials (`START_HERE.md` / `database/SetupDB.sql`):**
  Local setup instructions reference local MySQL credentials (`TCubedTs` / `TCubed2026`). These are strictly for local development—replace them with environment-injected credentials whenever the next team performs live web deployment.
* **User facing internal Database Errors:**
  Certain database exceptions are displayed directly to users,
  exposing internal configuration details and SQL errors.
  * *Recommendation:* Display user error messages that don't reveal too much while
    retain detailed exceptions in the serverv console.

---

## 2. Architectural Notes & Technical Debt

* **Logical Bucket Positions vs. Database `BucketId` (`model/TaskStatus.java`, `repository/TaskRepository.java`):**
  * `TaskStatus` (`1: To-Do`, `2: In Progress`, `3: Done`, `4: Trash`) labels its integer field `bucketId` ("database bucket ID"), and `Task` stores that same `1–4` value.
  * In `TaskRepository`, `1–4` is actually mapped to `BUCKET.Position` (logical column order) per board, while reads alias `bu.Position AS LogicalBucketId` and writes translate it to the real auto-incremented `BUCKET.BucketId`.
  * **Risky Fallback:** In both `updateTaskPosition` and `updateTaskForMember`, if the board/bucket lookup fails, the code falls back to writing the raw `1–4` value directly into `TASK.BucketId`—which can cause cross-project data bleed or a foreign key error instead of failing cleanly.
  * **Extensibility Note:** `ensureBoardBucketsExist` hardcodes the 4-column layout (`To-Do`, `In Progress`, `Done`, `Trash`), and `TaskStatus.fromBucketId` defaults unrecognized values to `TODO`.
* **Side-Effect on Read (`TaskRepository.getTasksByProjectName`):**
  * Calling `getTasksByProjectName` invokes `ensureBoardBucketsExist`, which inserts a new `PROJECT`, `BOARD`, and 4 `BUCKET` rows if the project name does not exist. A mistyped project name can silently create phantom workspaces in the database.
* **Inconsistent Repository-Level Authorization (`repository/TaskRepository.java`):**
  * `*ForMember` methods (`getTasksForMember`, `findTaskForMember`, `updateTaskForMember`, `deleteTaskForMember`) join `PROJECT_MEMBER` to verify user access, while `getTasksByProjectName`, `createTask`, and `updateTaskPosition` do not enforce membership at the repository layer.
* **Silent Unassignment & Ambiguous First-Name Matching (`TaskRepository.resolveAssignee`):**
  * Unmatched assignee inputs silently bind `NULL` (unassigned) instead of returning an error, and falling back to `LOWER(FirstName)` can match the wrong user if two accounts share a first name.
* **No Service Layer (`controller/` -> `repository/`):**
  Controllers currently call repositories directly with no intermediate service layer. As a result, business logic and SQL handling are concentrated in `TaskRepository.java` and `ProjectRepository.java`, which have grown significantly.
  * *Recommendation:* Consider introducing a `service/` layer before adding major new features.
* **Manual JDBC Connection Management (`repository/DatabaseConnectionManager.java`):**
  Database connectivity is managed manually via `-DDB_URL`, `-DDB_USER`, and `-DDB_PASSWORD` JVM properties rather than Spring Boot's auto-configured `DataSource` / HikariCP connection pooling and `application.properties`.
* **Documentation & Spec Drift (`docs/`):**
  Verify whether `docs/db_design/ERDiagram.png`, `docs/db_design/RelationSchema.png`, and `docs/TCubed Software Requirements Specification.pdf` fully match the latest `database/SetupDB.sql` schema and implemented use cases.

---

## 3. Build, Environment, & Test Gaps

* **Windows `JAVA_HOME` with NetBeans Bundled JDK:**
  Running `.\mvnw.cmd` from PowerShell fails if `JAVA_HOME` is unset, because NetBeans uses its own bundled JDK (e.g., `C:\Program Files\Apache NetBeans\jdk`) without registering `JAVA_HOME` in Windows.
* **Unit Test Coverage Gaps (`src/test/java/edu/regis/tcubed/`):**
  The suite currently includes 11 JUnit 5 / Mockito test classes (`AccountControllerTest`, `ArchiveApiControllerTest`, `AuthControllerTest`, `BoardControllerTest`, `ProjectApiControllerTest`, `TaskApiControllerTest`, `AccountRepositoryTest`, `ProjectRepositoryTest`, `TaskRepositoryTest`, `AccountTest`, and `TaskStatusTest`). Remaining untested classes are limited to:
  * `AuthInterceptor` (`config/AuthInterceptor.java`)
  * `ProjectController` (`controller/ProjectController.java`)
  * `DatabaseConnectionManager` (`repository/DatabaseConnectionManager.java`)
* **Java 23+ / Byte Buddy Compatibility (`pom.xml`):** Spring Boot 3.2.0 bundles Byte Buddy `1.14.10`, which officially supports up to Java 22. `pom.xml` already configures `-Dnet.bytebuddy.experimental=true -XX:+EnableDynamicAgentLoading` in `maven-surefire-plugin` as a temporary workaround for newer JDKs until Spring Boot is upgraded.

---

## 4. Open Functional Bugs

There are **no known blocker functional bugs** at the Version 1.0 handoff.

> **Note for v2.0 Developers:** Log any new UI, API, or database defects discovered during future sprints below (including severity, affected files, steps to reproduce, and expected vs. actual behavior).