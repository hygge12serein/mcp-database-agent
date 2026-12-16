\# 🔌 Model Context Protocol (MCP) Database Smart Data Agent



A secure, production-ready Node.js \& TypeScript database agent built using the official `@modelcontextprotocol/sdk`. This agent connects your LLM (like Claude Desktop) directly to a local PostgreSQL database, allowing you to ask analytical questions about your inventory in plain, natural language.



\---



\## ✨ Features



\- \*\*Schema Reflection:\*\* Exposes database schema metadata to the LLM via `get\_schema`.

\- \*\*Safe SQL Execution:\*\* Executes read-only queries with safety guardrails via `execute\_query`.

\- \*\*Strict Safety Rules:\*\*

&#x20; - Application-level regex blocks any modification commands (`INSERT`, `UPDATE`, `DELETE`, `DROP`).

&#x20; - Database-level read-only transactions (`BEGIN READ ONLY`) prevent accidental changes.

&#x20; - Hard limit of `LIMIT 100` on queries to protect the context window.



\---



\## 🛠️ Tech Stack



\- \*\*Runtime:\*\* Node.js (v18+)

\- \*\*Language:\*\* TypeScript

\- \*\*Database:\*\* PostgreSQL

\- \*\*Protocol:\*\* Model Context Protocol (MCP)



\---



\## ⚙️ Project Setup



\### 1. Database Configuration

Ensure your PostgreSQL database is running and has a table matching your dataset. Seed it with initial records.



\### 2. Environment Variables

Create a `.env` file in the root directory:

```env

DATABASE\_URL=postgresql://postgres:adminadmin@localhost:5432/mcp\_db



