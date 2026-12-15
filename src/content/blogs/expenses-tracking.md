---
title: Parsing PDF to track my monthly expenses
description: Writing a script to parse a monthly bank statement to access my expenses with PostgreSQL
date: 2026-12-15
tags:
  - PyMuPDF
  - Python
  - PostgreSQL
  - Learning
---

## The problem

Every month I faced the same problem: opening my bank app to find information about a specific transaction or digging through the PDF bank statement. Neither is difficult on its own, but neither allows easy readability or filtering by transaction type.

## The solution

A good way to put my skills to use was to turn this into a small project. I wrote a
Python script that extracts the transactions directly from the bank statement PDF and
loads them into a PostgreSQL database.

### Setting up the project

When working on isolated projects, it is best to develop inside a virtual environment.
The easiest way to do this is with [uv](https://docs.astral.sh/uv), a fast Python
package and project manager. You can use `pyenv` or `venv`, but I prefer `uv`:

```
uv venv
```

This creates a virtual environment named `.venv`.

Activate the environment following the instructions for your shell. Since I use Fish, I run:

```
source .venv/bin/activate.fish
```

<details>
  <summary>Optional: Running this project in Jupyter Notebook</summary>

If you are more comfortable working in Jupyter Notebooks, install `ipykernel` and
register a kernel for your virtual environment using `uv`:

```
uv pip install ipykernel
uv run ipython kernel install --user --name=YourKernelName
```

Then start Jupyter, create a new notebook, and select your kernel:

```
jupyter-notebook
```

</details>

### Parsing the file

Start by installing `PyMuPDF`, the library we will use to extract text from the PDF:

```
uv pip install pymupdf
```

> [!NOTE]
> After installation, you can run `pymupdf-config` to see what optional packages are
> available on your system to improve accuracy and speed.

Using a `with` statement ensures the PDF file is closed automatically once we finish
reading it:

```python
import re
import pymupdf

lines: list[str] = []

with pymupdf.open("edc-dec.pdf") as doc:
    for page in doc.pages(2, 4):
        text = page.get_text()
        lines.extend(line.strip() for line in text.splitlines() if line.strip())

        if re.search("Subtotal", text, re.IGNORECASE):
            break
```

> [!WARNING]
> This parsing logic is tailored to the layout of my bank's PDF statements.

Here we open the PDF as `doc`, iterate only over the pages containing transactions,
store each non-empty stripped line in `lines`, and stop once we hit `Subtotal`.

After extraction, the raw lines follow a repeating pattern that looks roughly like this:

```text
Fecha
Descripción
Monto
MXN
12/12
SUPERMARKET PURCHASE
$ 450.00
14/12
COFFEE SHOP
$ 85.50
Subtotal
```

To keep our parsed records structured and type-checked, we define a `TypedDict`:

```python
from typing import TypedDict


class Expense(TypedDict):
    date: str
    description: str
    amount: float
```

Next, we define the regular expressions and header prefixes we want to ignore while
scanning the extracted lines:

```python
DATE_REGEX = re.compile(r"(\d+)/(\d+)")
AMOUNT_REGEX = re.compile(r"(-?)\s*\$\s*([\d,]+\.\d+)")
IGNORE_PREFIXES = ("Fecha", "Número", "MXN")
```

Now we iterate through `lines[4:-1]` (skipping the table headers at the top and the
trailing `Subtotal` line), collecting each transaction's date, description, and amount
into `expenses`:

```python
from datetime import date

expenses: list[Expense] = []
current_date: str | None = None
current_desc: str | None = None
current_amount: float | None = None

for line in lines[4:-1]:
    if line.startswith(IGNORE_PREFIXES):
        continue

    if match := DATE_REGEX.match(line):
        if (
            current_date is not None
            and current_desc is not None
            and current_amount is not None
        ):
            expenses.append(
                {
                    "date": current_date,
                    "description": current_desc,
                    "amount": current_amount,
                }
            )

        day, month = map(int, match.groups())
        current_date = date(2026, month, day).strftime("%Y-%m-%d")
        current_desc = None
        current_amount = None

    elif match := AMOUNT_REGEX.match(line):
        sign, number = match.groups()
        current_amount = float(f"{sign}{number.replace(',', '')}")

    elif line.startswith(("S", "P", "C")):
        current_desc = line

if current_date is not None and current_desc is not None and current_amount is not None:
    expenses.append(
        {
            "date": current_date,
            "description": current_desc,
            "amount": current_amount,
        }
    )
```

### (Optional) Saving data into a CSV file

As an intermediate step, we can export the parsed transactions to a CSV file using the
standard `csv` library:

```python
import csv

with open("expenses_dec_2026.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "description", "amount"])
    writer.writeheader()
    writer.writerows(expenses)
```

### Connecting to a database

For the following steps to work, you must first set up a PostgreSQL database. If you
haven't done that yet, check out my guide on
[Setting up PostgreSQL with DBeaver](https://marcoslopezm.github.io/blog/setting-up-postgresql-arch/).

For this project, I created a database named `anakto` and used `python-dotenv` to load
my credentials from a `.env` file.

> [!TIP]
> Always add `.env` to your `.gitignore` file so credentials are never committed.

Install `python-dotenv` and `psycopg2`:

```
uv pip install python-dotenv psycopg2
```

<details>
  <summary>.env</summary>

It is common practice to use uppercase names for environment variables, and using a
`DB_` prefix avoids colliding with built-in system variables like `USER`:

```dotenv
DB_USER=yourusername
DB_PASSWORD=yourpassword
```

</details>

Load the environment variables using `load_dotenv()` and `os.getenv()`:

```python
import os
from dotenv import load_dotenv

load_dotenv()

user = os.getenv("DB_USER")
password = os.getenv("DB_PASSWORD")
```

Now connect to PostgreSQL with `psycopg2`. Using `with conn:` handles committing (or
rolling back on error) automatically, and `with conn.cursor()` closes the cursor when
done. We use `execute_values` to bulk-insert all records in a single statement:

```python
import psycopg2
from psycopg2.extras import execute_values

conn = psycopg2.connect(
    host="localhost",
    dbname="anakto",
    user=user,
    password=password,
    port=5432,
)

with conn:
    with conn.cursor() as cursor:
        cursor.execute("DROP TABLE IF EXISTS expenses_dec_2026;")

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS expenses_dec_2026 (
                id SERIAL PRIMARY KEY,
                transaction_date DATE NOT NULL,
                description VARCHAR(200) NOT NULL,
                amount NUMERIC(12,2) NOT NULL
            );
        """)

        insert_query = """
            INSERT INTO expenses_dec_2026 (transaction_date, description, amount)
            VALUES %s
        """

        records = [(e["date"], e["description"], e["amount"]) for e in expenses]
        execute_values(cursor, insert_query, records)

conn.close()
```

### Querying the data

With the data loaded into `anakto`, we can now run queries in DBeaver to inspect and
filter our monthly spending.

> [!TIP]
> If you are handling sensitive data and are unsure which files Git is tracking, run
> `git ls-files` to list every tracked file in your repository.
