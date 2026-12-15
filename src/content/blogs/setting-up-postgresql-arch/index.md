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

This guide walks through installing PostgreSQL and DBeaver on Arch Linux (CachyOS), creating a sample database, and exploring its structure using `information_schema`.

## Configuring the environment

These commands are tailored for Arch Linux (CachyOS). If you are on another distribution, use the equivalent package manager commands for your system.

## PostgreSQL

Update your system and install PostgreSQL:

```bash
sudo pacman -Syu postgresql
```

Initialize the database cluster by switching to the `postgres` user and setting up the data directory:

```bash
sudo -iu postgres initdb -D /var/lib/postgres/data
```

![Initialize database cluster](initialize.database.cluster.jpg)

Start and enable the PostgreSQL service:

```bash
sudo systemctl enable --now postgresql
```

> [!TIP]
> Verify that the service is running with `systemctl is-active postgresql`.

Next, switch to the `postgres` user and create a new database role using `createuser`. Naming it the same as your Linux username lets you access the PostgreSQL shell without specifying a user each time.

```bash
sudo -iu postgres createuser --interactive
```

When prompted, enter your Linux username and answer `y` to make the new role a superuser (or `n` for superuser and `y` to allow creating databases).

> [!TIP]
> You can check your Linux username with `whoami`.

Verify the new role and its permissions with `\du`:

```bash
sudo -iu postgres psql -c "\du"
```

### Creating a database

Because the PostgreSQL role matches your Linux username, you can create a new database directly with `createdb`:

```bash
createdb company_db
```

Set a password for your PostgreSQL user (required for GUI tools like DBeaver to connect over TCP/IP):

```bash
psql -d company_db -c "\password"
```

## DBeaver

Install DBeaver from the official repositories:

```bash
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

```sql
CREATE TABLE employees (
    employee_id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    department VARCHAR(50),
    salary NUMERIC(10, 2)
);

INSERT INTO employees (first_name, last_name, department, salary) VALUES
    ('Alice', 'Chen', 'Engineering', 95000.00),
    ('Marcus', 'Vance', 'Marketing', 72000.00),
    ('Elena', 'Rostova', 'Engineering', 105000.00),
    ('David', 'Kim', 'Sales', 68000.00),
    ('Priya', 'Patel', 'Product', 88000.00);
```

![Executing script to create and populate table](populating.db.day1.jpg)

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

| table_name |
| :--------- |
| employees  |

Inspect the columns and data types of the `employees` table:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'employees';
```

| column_name | data_type         |
| :---------- | :---------------- |
| employee_id | integer           |
| first_name  | character varying |
| last_name   | character varying |
| department  | character varying |
| salary      | numeric           |

Count the number of rows in the table:

```sql
SELECT count(*) AS total_employees
FROM employees;
```

| total_employees |
| :-------------- |
| 5               |

> [!TIP]
> Use clear, descriptive column aliases so anyone reading the output immediately understands what the numbers represent.

Count the number of columns in the table:

```sql
SELECT count(*) AS total_columns
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'employees';
```

| total_columns |
| :------------ |
| 5             |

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
</style>
