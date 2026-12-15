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

This article is all about setting up a local PostgreSQL environment, connecting it to DBeaver, and exploring a sample database using `information_schema`.

## Configuring the environment

I am using Arch Linux (CachyOS), so if you are on another distribution, look up the equivalent package manager commands.

## PostgreSQL

Update the system and install PostgreSQL:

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

#### Creating a database

Because the PostgreSQL role matches your Linux username, you can create the database directly with `createdb`:

```bash
createdb sql_challenge
```

Set a password for your PostgreSQL user (required for tools like DBeaver to connect over TCP/IP):

```bash
psql -d sql_challenge -c "\password"
```

## DBeaver

Install DBeaver from the official repositories:

```bash
sudo pacman -S dbeaver
```

Open DBeaver and create a new PostgreSQL connection with the following settings:

- **Host:** `localhost`
- **Port:** `5432`
- **Database:** `sql_challenge`
- **Username:** Your Linux username
- **Password:** The password you set above

<div class="image-row">

![Create DB connection](./create.db.connection.jpg)
![Set user and password](./db.connection.user.password.jpg)

</div>

Next, create and populate the tables by running the `day-01/setup.sql` script from the challenge repository. Open the file in DBeaver, link it to the `sql_challenge` connection, and execute it.

![Executing script to create and populate table](populating.db.day1.jpg)

To verify everything worked, open a new SQL editor and run:

```sql
SELECT * FROM employees;
```

![Verifying table creation](running.query.day1.jpg)

## Introduction to SQL

List all tables in the `public` schema:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';
```

The `information_schema` is a catalog that describes the structure of a database (tables, columns, and data types).

> [!TIP]
> Exploring `information_schema` is a quick way to understand the data a team is working with.

Inspect the columns and data types of a specific table:

```sql
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'employees';
```

Count the number of rows in a table:

```sql
SELECT count(*) AS total_employees
FROM employees;
```

> [!TIP]
> Use clear, descriptive column aliases so a non-technical reader can immediately understand what the numbers represent.

Count the number of columns in a table:

```sql
SELECT count(*) AS total_columns
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'employees';
```

With PostgreSQL and DBeaver configured and the first dataset loaded, the environment is ready for Day 2's filtering and aggregation exercises.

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
</style>
