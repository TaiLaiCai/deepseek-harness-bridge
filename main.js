const {
  ItemView,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  requestUrl,
} = require("obsidian");

const VIEW_TYPE = "deepseek-harness-view";
const DEFAULT_ENDPOINT = "http://127.0.0.1:3080";
const DEFAULT_SETTINGS = {
  endpoint: DEFAULT_ENDPOINT,
};

function normalizeEndpoint(value) {
  const url = new URL(value.trim());
  if (!/^https?:$/.test(url.protocol)) {
    throw new Error("Only HTTP and HTTPS endpoints are supported.");
  }
  url.pathname = url.pathname.replace(/\/$/, "");
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

class HarnessView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType() {
    return VIEW_TYPE;
  }

  getDisplayText() {
    return "DeepSeek Harness";
  }

  getIcon() {
    return "bot";
  }

  async onOpen() {
    await this.render();
  }

  async render() {
    const container = this.containerEl.children[1];
    container.empty();
    container.addClass("dsh-bridge-container");

    const endpoint = await this.plugin.resolveEndpoint();

    const iframe = container.createEl("iframe", {
      attr: {
        src: endpoint,
        title: "DeepSeek Harness",
        allow: "clipboard-read; clipboard-write",
      },
    });
    iframe.addClass("dsh-bridge-frame");
  }
}

class HarnessSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "DeepSeek Harness Bridge" });

    new Setting(containerEl)
      .setName("Harness endpoint")
      .setDesc("Loopback for a local instance, or a private HTTPS/LAN address for remote devices.")
      .addText((text) => text
        .setPlaceholder(DEFAULT_ENDPOINT)
        .setValue(this.plugin.settings.endpoint)
        .onChange(async (value) => {
          try {
            this.plugin.settings.endpoint = normalizeEndpoint(value);
            await this.plugin.saveSettings();
          } catch (error) {
            new Notice(error.message);
          }
        }));

    new Setting(containerEl)
      .setName("Test connection")
      .setDesc("Checks whether the configured Harness endpoint responds.")
      .addButton((button) => button
        .setButtonText("Test")
        .onClick(async () => {
          try {
            await requestUrl({
              url: this.plugin.settings.endpoint,
              method: "GET",
              throw: true,
            });
            new Notice("DeepSeek Harness is reachable.");
          } catch (error) {
            new Notice(`Connection failed: ${error.message}`);
          }
        }));
  }
}

module.exports = class DeepSeekHarnessBridge extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    try {
      this.settings.endpoint = normalizeEndpoint(this.settings.endpoint);
    } catch {
      this.settings.endpoint = DEFAULT_SETTINGS.endpoint;
    }

    this.registerView(VIEW_TYPE, (leaf) => new HarnessView(leaf, this));
    this.addRibbonIcon("bot", "Open DeepSeek Harness", () => this.activateView());
    this.addCommand({
      id: "open-deepseek-harness",
      name: "Open DeepSeek Harness",
      callback: () => this.activateView(),
    });
    this.registerObsidianProtocolHandler("dsh", () => this.activateView());
    this.addSettingTab(new HarnessSettingTab(this.app, this));
  }

  async onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
  }

  async saveSettings() {
    await this.saveData(this.settings);
    this.resolvedEndpoint = null;
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
      leaf.view.render();
    }
  }

  async resolveEndpoint() {
    if (this.resolvedEndpoint) {
      return this.resolvedEndpoint;
    }

    const candidates = [...new Set([DEFAULT_ENDPOINT, this.settings.endpoint])];
    for (const endpoint of candidates) {
      try {
        await requestUrl({ url: endpoint, method: "GET", throw: true });
        this.resolvedEndpoint = endpoint;
        return endpoint;
      } catch {
        // Try the next endpoint.
      }
    }

    return this.settings.endpoint;
  }

  async activateView() {
    let [leaf] = this.app.workspace.getLeavesOfType(VIEW_TYPE);
    if (!leaf) {
      leaf = this.app.workspace.getLeaf("tab");
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    this.app.workspace.revealLeaf(leaf);
  }
};
