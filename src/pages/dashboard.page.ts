import type { Locator, Page } from "@playwright/test";
import {
  DASHBOARD_DOCUMENTATION_CARD,
  DASHBOARD_LOG_CARD,
  DASHBOARD_OVERVIEW_CARD,
  LOG_SHOW_BTN,
  MAIN,
  PAGE_DASHBOARD_HEADER,
} from "../selectors/ids.js";
import { BasePage } from "./base.page.js";
import { ouiaSelector } from "../utils/ouia.js";

export class DashboardPage extends BasePage {
  readonly heading: Locator;
  readonly overviewSection: Locator;
  readonly hostSection: Locator;
  readonly jvmSection: Locator;
  readonly memorySection: Locator;
  readonly logSection: Locator;
  readonly showLogButton: Locator;
  readonly generalResources: Locator;
  readonly getHelp: Locator;

  constructor(page: Page) {
    super(page);
    const main = page.locator(ouiaSelector(MAIN));
    this.heading = page.locator(ouiaSelector(PAGE_DASHBOARD_HEADER)).getByRole("heading", { level: 1 });
    const documentationCard = page.locator(ouiaSelector(DASHBOARD_DOCUMENTATION_CARD));
    this.overviewSection = page.locator(ouiaSelector(DASHBOARD_OVERVIEW_CARD));
    // RuntimeCard (Host, JVM, Memory & Threads) has no OUIA IDs yet — headings are the fallback.
    this.hostSection = main.getByRole("heading", { name: "Host", level: 2 });
    this.jvmSection = main.getByRole("heading", { name: "JVM", level: 2 });
    this.memorySection = main.getByRole("heading", { name: "Memory & Threads", level: 2 });
    this.logSection = page.locator(ouiaSelector(DASHBOARD_LOG_CARD));
    this.showLogButton = page.locator(ouiaSelector(LOG_SHOW_BTN));
    this.generalResources = documentationCard.getByRole("heading", { name: "General Resources", level: 2 });
    this.getHelp = documentationCard.getByRole("heading", { name: "Get Help", level: 2 });
  }
}
