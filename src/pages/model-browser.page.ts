import type { Locator, Page } from "@playwright/test";
import {
  ADD_BTN,
  ADD_MODAL,
  CANCEL_BTN,
  DELETE_BTN,
  DELETE_MODAL,
  EDIT_BTN,
  FIND_RESOURCE_CANCEL_BTN,
  FIND_RESOURCE_MODAL,
  MAIN,
  MODEL_BROWSER_ATTRIBUTES_FILTER,
  MODEL_BROWSER_BACK_BTN,
  MODEL_BROWSER_COLLAPSE_BTN,
  MODEL_BROWSER_FIND_BTN,
  MODEL_BROWSER_FORWARD_BTN,
  MODEL_BROWSER_GLOBAL_OPS_SWITCH,
  MODEL_BROWSER_HOME_BTN,
  MODEL_BROWSER_REFRESH_BTN,
  MODEL_BROWSER_TREE,
  NAV_MODEL_BROWSER,
  RESOURCE_BREADCRUMB,
  RESOURCE_HEADER,
  RESOURCE_LIST_ADD_BTN,
  RESOURCE_LIST_EMPTY,
  SAVE_BTN,
  ouia,
} from "../selectors/ids.js";
import { BasePage } from "./base.page.js";
import { ouiaSelector } from "../utils/ouia.js";

export type TabName = "Data" | "Attributes" | "Operations" | "Capabilities";

const TOP_LEVEL_RESOURCES = [
  "core-service",
  "deployment",
  "deployment-overlay",
  "extension",
  "interface",
  "path",
  "socket-binding-group",
  "subsystem",
  "system-property",
] as const;

export type TopLevelResource = (typeof TOP_LEVEL_RESOURCES)[number];

export { TOP_LEVEL_RESOURCES };

/** Model browser page object — tree navigation, resource details, tabs, and filtering. */
export class ModelBrowserPage extends BasePage {
  readonly main: Locator;
  readonly tree: Locator;
  readonly resourceHeading: Locator;
  readonly backButton: Locator;
  readonly forwardButton: Locator;
  readonly homeButton: Locator;
  readonly refreshButton: Locator;
  readonly findButton: Locator;
  readonly collapseButton: Locator;
  readonly findResourceModal: Locator;
  readonly findResourceCancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.main = page.locator(ouiaSelector(MAIN));
    this.tree = page.locator(ouiaSelector(MODEL_BROWSER_TREE));
    this.resourceHeading = page.locator(ouiaSelector(RESOURCE_HEADER)).first();
    this.backButton = page.locator(ouiaSelector(MODEL_BROWSER_BACK_BTN));
    this.forwardButton = page.locator(ouiaSelector(MODEL_BROWSER_FORWARD_BTN));
    this.homeButton = page.locator(ouiaSelector(MODEL_BROWSER_HOME_BTN));
    this.refreshButton = page.locator(ouiaSelector(MODEL_BROWSER_REFRESH_BTN));
    this.findButton = page.locator(ouiaSelector(MODEL_BROWSER_FIND_BTN));
    this.collapseButton = page.locator(ouiaSelector(MODEL_BROWSER_COLLAPSE_BTN));
    this.findResourceModal = page.locator(ouiaSelector(FIND_RESOURCE_MODAL));
    this.findResourceCancelButton = page.locator(ouiaSelector(FIND_RESOURCE_CANCEL_BTN));
  }

  // ------------------------------------------------------ child resources

  noChildResources(): Locator {
    return this.main.locator(ouiaSelector(RESOURCE_LIST_EMPTY));
  }

  childResource(name: string): Locator {
    return this.main.locator(ouiaSelector(ouia("child-resource", name)));
  }

  addButton(): Locator {
    return this.main.locator(ouiaSelector(RESOURCE_LIST_ADD_BTN));
  }

  viewButton(name: string): Locator {
    return this.main.locator(ouiaSelector(ouia("child-resource", name, "view", "btn")));
  }

  removeButton(name: string): Locator {
    return this.main.locator(ouiaSelector(ouia("child-resource", name, "remove", "btn")));
  }

  async addChildResource(fields: Record<string, string>): Promise<void> {
    await this.addButton().click();
    // Add modals can stack (capability references) — the topmost one is the active one.
    const modal = this.page.locator(ouiaSelector(ADD_MODAL)).last();
    await modal.waitFor({ state: "visible" });
    for (const [label, value] of Object.entries(fields)) {
      await modal.getByRole("textbox", { name: label }).fill(value);
    }
    await modal.locator(ouiaSelector(ADD_BTN)).click();
    await modal.waitFor({ state: "hidden" });
  }

  async removeChildResource(name: string): Promise<void> {
    await this.removeButton(name).click();
    const dialog = this.page.locator(ouiaSelector(DELETE_MODAL));
    await dialog.waitFor({ state: "visible" });
    await dialog.locator(ouiaSelector(DELETE_BTN)).click();
    await dialog.waitFor({ state: "hidden" });
  }

  // ------------------------------------------------------ data tab editing

  editButton(): Locator {
    return this.tabPanel("Data").locator(ouiaSelector(EDIT_BTN));
  }

  saveButton(): Locator {
    return this.tabPanel("Data").locator(ouiaSelector(SAVE_BTN));
  }

  cancelEditButton(): Locator {
    return this.tabPanel("Data").locator(ouiaSelector(CANCEL_BTN));
  }

  /** Input of a Data tab form item, identified by the attribute name (e.g. "value"). */
  dataAttributeInput(attrName: string): Locator {
    return this.tabPanel("Data")
      .locator(ouiaSelector(ouia("form-item", attrName)))
      .getByRole("textbox");
  }

  dataAttributeValue(attrName: string): Locator {
    return this.tabPanel("Data").getByText(attrName).locator("..").locator("+ dd");
  }

  // ------------------------------------------------------ alerts

  successAlert(): Locator {
    return this.page.getByText("success alert:", { exact: false });
  }

  async navigate(): Promise<void> {
    await this.page.locator(ouiaSelector(NAV_MODEL_BROWSER)).click();
    await this.tree.waitFor({ state: "visible" });
    await this.resourceHeading.waitFor({ state: "visible" });
  }

  treeItem(name: string): Locator {
    return this.page.getByRole("treeitem", { name, exact: true });
  }

  async selectTreeItem(name: string): Promise<void> {
    await this.treeItem(name).click();
    await this.page.locator(ouiaSelector(MAIN)).waitFor({ state: "visible" });
  }

  async expandTreeItem(name: string): Promise<void> {
    const item = this.treeItem(name);
    const isExpanded = await item.getAttribute("aria-expanded");
    if (isExpanded !== "true") {
      await item.getByRole("button").first().click();
    }
  }

  async navigateToChild(parent: string, child: string): Promise<void> {
    await this.selectTreeItem(parent);
    await this.expandTreeItem(parent);
    const childItem = this.treeItem(child);
    await childItem.waitFor({ state: "visible" });
    await childItem.click();
    await this.resourceHeading.filter({ hasText: child }).waitFor({ state: "visible" });
  }

  breadcrumb(): Locator {
    return this.page.locator(ouiaSelector(RESOURCE_BREADCRUMB)).getByRole("list").last();
  }

  async breadcrumbText(): Promise<string | null> {
    return await this.breadcrumb().textContent();
  }

  tab(name: TabName): Locator {
    return this.page.getByRole("tab", { name });
  }

  async selectTab(name: TabName): Promise<void> {
    await this.tab(name).click();
    await this.page.getByRole("tabpanel", { name }).waitFor({ state: "visible" });
  }

  tabPanel(name: TabName): Locator {
    return this.page.getByRole("tabpanel", { name });
  }

  attributesFilter(): Locator {
    return this.page.locator(ouiaSelector(MODEL_BROWSER_ATTRIBUTES_FILTER)).getByRole("textbox");
  }

  globalOperationsSwitch(): Locator {
    return this.page.locator(ouiaSelector(MODEL_BROWSER_GLOBAL_OPS_SWITCH));
  }
}
