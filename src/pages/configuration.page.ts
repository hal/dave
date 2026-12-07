import type { Locator, Page } from "@playwright/test";
import { MAIN, NAV_CONFIGURATION, PAGE_CONFIGURATION } from "../selectors/ids.js";
import { BasePage } from "./base.page.js";
import { ouiaSelector } from "../utils/ouia.js";

const CONFIGURATION_ITEMS = ["Subsystems", "Interfaces", "Socket Bindings", "Paths", "System Properties"] as const;

export type ConfigurationItem = (typeof CONFIGURATION_ITEMS)[number];

export { CONFIGURATION_ITEMS };

export class ConfigurationPage extends BasePage {
  readonly heading: Locator;
  readonly finder: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator(ouiaSelector(MAIN)).getByRole("heading", { name: "Configuration", level: 1 });
    this.finder = page.locator(ouiaSelector(PAGE_CONFIGURATION));
  }

  async navigate(): Promise<void> {
    await this.page.locator(ouiaSelector(NAV_CONFIGURATION)).click();
    await this.finder.waitFor({ state: "visible" });
  }

  treeItem(name: string): Locator {
    return this.finder.getByRole("treeitem", { name, exact: true });
  }
}
