import { describe, expect, it } from "vitest";
import { getFlowTemplate, listFlowTemplates } from "./templates";
import { validateFlowForActivation } from "./validate";

describe("starter flow templates", () => {
  it("prioritizes the interactive Product & Service Menu template first", () => {
    const templates = listFlowTemplates();
    expect(templates.length).toBeGreaterThanOrEqual(4);
    expect(templates[0].slug).toBe("sales_menu");
    expect(getFlowTemplate("sales_menu")).not.toBeNull();
  });

  it("every starter template passes activation validation with zero issues", () => {
    for (const tmpl of listFlowTemplates()) {
      const issues = validateFlowForActivation(
        {
          name: tmpl.name,
          trigger_type: tmpl.trigger_type,
          trigger_config: tmpl.trigger_config as Record<string, unknown>,
          entry_node_id: tmpl.entry_node_id,
        },
        tmpl.nodes.map((n) => ({
          node_key: n.node_key,
          node_type: n.node_type,
          config: n.config as Record<string, unknown>,
        })),
      );
      expect(issues, `${tmpl.slug} validation issues`).toEqual([]);
    }
  });
});
