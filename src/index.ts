import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { getDbSchema, runReadOnlyQuery } from "./db.js";

// Initialize the MCP Server
const server = new McpServer({
  name: "mcp-database-agent",
  version: "1.0.0",
});

// Tool 1: Inspect Database Schema
server.tool(
  "get_schema",
  "Retrieves the list of tables and their column metadata from the database",
  {},
  async () => {
    try {
      const schema = await getDbSchema();
      return {
        content: [{ type: "text", text: JSON.stringify(schema, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: "text", text: `Failed to fetch schema: ${error.message}` }],
      };
    }
  }
);

// Tool 2: Safe Read-Only Query Execution
server.tool(
  "execute_query",
  "Executes a read-only SQL SELECT query. Do not use for modifications (INSERT/UPDATE/DELETE/DROP).",
  {
    sql: z.string().describe("The SQL SELECT query to run"),
  },
  async ({ sql }) => {
    // 1. Basic check to block write actions
    const isWriteQuery = /^\s*(create|alter|drop|insert|update|delete|truncate|grant|revoke|call)/i.test(sql);
    if (isWriteQuery) {
      return {
        isError: true,
        content: [{ type: "text", text: "Security Block: Only read-only (SELECT) statements are permitted." }],
      };
    }

    // 2. Auto-append LIMIT to safeguard LLM tokens and memory
    let safetySql = sql.trim();
    if (!/limit\s+\d+/i.test(safetySql)) {
      // If SQL statement ends with a semicolon, remove it to safely append LIMIT
      if (safetySql.endsWith(';')) {
        safetySql = safetySql.slice(0, -1);
      }
      safetySql = `${safetySql} LIMIT 100`;
    }

    try {
      const results = await runReadOnlyQuery(safetySql);
      return {
        content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      };
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: "text", text: `SQL Execution Error: ${error.message}` }],
      };
    }
  }
);

// Start the server using Standard Input/Output (stdio) transport
async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Database Agent running on stdio");
}

run().catch((err) => {
  console.error("Fatal error starting MCP server:", err);
  process.exit(1);
});
