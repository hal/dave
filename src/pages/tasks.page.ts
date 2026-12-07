import type { Locator, Page } from "@playwright/test";
import { MAIN, NAV_TASKS, PAGE_TASKS_HEADER, ouia } from "../selectors/ids.js";
import { BasePage } from "./base.page.js";
import { ouiaSelector } from "../utils/ouia.js";

/** Task display names mapped to their stable halOP task IDs (used to build OUIA IDs). */
const TASKS = {
  "Data source": "data-source",
  Logging: "logging",
  "Management SSL": "management-ssl",
  "Reverse proxy": "reverse-proxy",
  SSL: "ssl",
  Statistics: "statistics",
} as const;

export type TaskName = keyof typeof TASKS;

const TASK_NAMES = Object.keys(TASKS) as readonly TaskName[];

export { TASK_NAMES };

export class TasksPage extends BasePage {
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator(ouiaSelector(PAGE_TASKS_HEADER)).getByRole("heading", { level: 1 });
  }

  async navigate(): Promise<void> {
    await this.page.locator(ouiaSelector(NAV_TASKS)).click();
    await this.page.locator(ouiaSelector(MAIN)).waitFor({ state: "visible" });
  }

  taskCard(name: TaskName): Locator {
    return this.page.locator(ouiaSelector(ouia("task", TASKS[name], "card")));
  }

  launchButton(name: TaskName): Locator {
    return this.page.locator(ouiaSelector(ouia("task", TASKS[name], "launch", "btn")));
  }
}
