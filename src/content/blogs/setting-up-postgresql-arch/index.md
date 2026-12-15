---
title: "Setting up PostgreSQL and DBeaver on Arch Linux"
description: "Install and configure PostgreSQL and DBeaver on Arch/CachyOS, populate a sample database, and run your first SQL queries."
date: 2026-12-15
tags:
  - PostgreSQL
  - Arch
  - CachyOS
  - DBeaver
  - SQL
---

This guide walks you through installing PostgreSQL and DBeaver on Arch Linux (CachyOS), creating a sample database, and exploring its structure using `information_schema`. These commands are tailored for Arch Linux (CachyOS).

## PostgreSQL

Update your system and install PostgreSQL:

```
sudo pacman -Syu postgresql
```

Initialize the database cluster by switching to the `postgres` user and setting up the data directory:

```
sudo -iu postgres initdb -D /var/lib/postgres/data
```

![Initialize database cluster](initialize.database.cluster.jpg)

Start and enable the PostgreSQL service:

```
sudo systemctl enable --now postgresql
```

> [!TIP]
> Verify that the service is running with `systemctl is-active postgresql`.

Next, switch to the `postgres` user and create a new database role using `createuser`. Naming it the same as your Linux username lets you access the PostgreSQL shell without specifying a user each time.

```
sudo -iu postgres createuser --interactive
```

When prompted, enter your Linux username and answer `y` to make the new role a superuser (or `n` for superuser and `y` to allow creating databases).

> [!TIP]
> You can check your Linux username with `whoami`.

Verify the new role and its permissions with `\du`:

```
sudo -iu postgres psql -c "\du"
```

### Creating a database

Because the PostgreSQL role matches your Linux username, you can create a new database directly with `createdb`:

```
createdb company_db
```

Set a password for your PostgreSQL user (required for GUI tools like DBeaver to connect over TCP/IP):

```
psql -d company_db -c "\password"
```

## DBeaver

Install DBeaver from the official repositories:

```
sudo pacman -S dbeaver
```

Open DBeaver and create a new PostgreSQL connection with the following settings:

- **Host:** `localhost`
- **Port:** `5432`
- **Database:** `company_db`
- **Username:** Your Linux username
- **Password:** The password you set above

<div class="image-row">

![Create DB connection](./create.db.connection.jpg)
![Set user and password](./db.connection.user.password.jpg)

</div>

Next, open a new SQL editor linked to your `company_db` connection and run the following script to create and populate a sample `employees` table:

![Executing script to create and populate table](populating.db.day1.jpg)

<details>
  <summary>SQL code</summary>

```sql
CREATE TABLE employees (
    employee_id     SERIAL PRIMARY KEY,
    first_name      VARCHAR(50)   NOT NULL,
    last_name       VARCHAR(50)   NOT NULL,
    email           VARCHAR(100)  UNIQUE NOT NULL,
    department      VARCHAR(50)   NOT NULL,
    job_title       VARCHAR(100)  NOT NULL,
    salary          INTEGER       NOT NULL,
    hire_date       DATE          NOT NULL,
    is_active       BOOLEAN       DEFAULT TRUE
);

INSERT INTO employees (first_name, last_name, email, department, job_title, salary, hire_date, is_active)
VALUES
    ('Amara',  'Osei',      'amara.osei@techcorp.com',      'Engineering',  'Data Engineer',          72000, '2025-01-15', TRUE),
    ('Ravi',   'Mehta',     'ravi.mehta@techcorp.com',       'Engineering',  'Backend Developer',      68000, '2025-02-01', TRUE),
    ('Isla',   'Campbell',  'isla.campbell@techcorp.com',     'Analytics',    'Data Analyst',           55000, '2025-03-10', TRUE),
    ('Kwame',  'Asante',    'kwame.asante@techcorp.com',     'Analytics',    'Analytics Engineer',     65000, '2025-01-20', TRUE),
    ('Freya',  'Lindqvist', 'freya.lindqvist@techcorp.com',  'Marketing',    'Marketing Analyst',      52000, '2025-04-05', TRUE),
    ('Mateo',  'Rivera',    'mateo.rivera@techcorp.com',     'Engineering',  'Senior Data Engineer',   85000, '2025-02-15', TRUE),
    ('Priya',  'Sharma',    'priya.sharma@techcorp.com',     'Product',      'Product Analyst',        58000, '2025-03-01', TRUE),
    ('Finn',   'O''Brien',  'finn.obrien@techcorp.com',      'Engineering',  'DevOps Engineer',        70000, '2025-05-12', TRUE),
    ('Yuki',   'Tanaka',    'yuki.tanaka@techcorp.com',      'Analytics',    'Senior Data Analyst',    67000, '2025-01-08', TRUE),
    ('Sienna', 'Walsh',     'sienna.walsh@techcorp.com',     'Marketing',    'Growth Analyst',         54000, '2025-06-01', FALSE);
```

</details>

To verify everything worked, run:

```sql
SELECT * FROM employees;
```

![Verifying table creation](running.query.day1.jpg)

## Exploring the database with SQL

Once your data is loaded, you can inspect the database structure using `information_schema`—a built-in catalog that describes tables, columns, and data types.

> [!TIP]
> Exploring `information_schema` is a quick way to understand an unfamiliar database before writing complex queries.

List all tables in the `public` schema:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';
```

Inspect the columns and data types of the `employees` table:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'employees';
```

Count the number of rows in the table:

```sql
SELECT count(*) AS total_employees
FROM employees;
```

> [!TIP]
> Use clear, descriptive column aliases so anyone reading the output immediately understands what the numbers represent.

Count the number of columns in the table:

```sql
SELECT count(*) AS total_columns
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'employees';
```

With PostgreSQL and DBeaver running locally and a sample dataset loaded, you have a clean sandbox ready for practicing queries, joins, and schema design.

<style>
.image-row {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.image-row p {
  display: contents; /* Prevents Markdown's auto <p> wrapper from breaking flex */
}

.image-row img:first-child {
  width: 58%;
  height: auto;
}

.image-row img:last-child {
  width: 38%;
  height: auto;
}

@media (max-width: 640px) {
  .image-row {
    flex-direction: column;
  }

  .image-row img:first-child,
  .image-row img:last-child {
    width: 100%;
  }
}

details {
  margin: 1.5rem 0;
}

summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--dark);
  background-color: var(--secondary);
  padding: 0.35rem 0.75rem;
  border-radius: 5px;
  width: fit-content;
  user-select: none;
  transition: background-color 0.15s ease;
}

summary:hover {
  background-color: color-mix(in srgb, var(--primary) 20%, var(--secondary));
}

details[open] summary {
  margin-bottom: 0.75rem;
}
</style>
