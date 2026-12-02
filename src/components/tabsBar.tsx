import { For, computed } from "xtags";
import type { EditorManager, EditorFile } from "@/editorManager";
import { fileIcon } from "./fileIcons";
import { icon } from "./icons";

/** The visible face of EditorManager.activeFiles/activeFile. Owns no state of its own. */
export function createTabsBar(editorManager: EditorManager, closeFile: (id: string) => void): HTMLElement {
  return (
    <div id="tabs-bar" role="tablist">
      <For each={editorManager.activeFiles} key={(file: EditorFile) => file.id}>
        {(_file, _index, file) => Tab(editorManager, file, closeFile)}
      </For>
    </div>
  ) as HTMLElement;
}

function Tab(
  editorManager: EditorManager,
  file: () => EditorFile,
  closeFile: (id: string) => void,
): Node {
  const id = file().id;
  const isActive = computed(() => editorManager.activeFile()?.id === id);
  const tab = (
    <div
      role="tab"
      tabindex={0}
      aria-selected={computed(() => String(isActive()))}
      class={computed(() => ({ tab: true, active: isActive() }))}
      title={computed(() => file().url ?? `${file().name} (not saved yet)`)}
      onClick={() => editorManager.switchTo(id)}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") editorManager.switchTo(id);
      }}
    >
      {computed(() => fileIcon(file().name, false))}
      <span class="tab-name">{computed(() => file().name)}</span>
      <span
        class={computed(() => ({
          "tab-dirty-dot": true,
          visible: file().dirty(),
        }))}
        title="Unsaved changes"
      />
      <button
        type="button"
        class="tab-close"
        title="Close"
        aria-label={computed(() => `Close ${file().name}`)}
        onClick={(e: Event) => {
          e.stopPropagation();
          closeFile(id);
        }}
      >
        {icon("x", 14)}
      </button>
    </div>
  ) as HTMLElement;
  // Keep the active tab in view when the bar scrolls horizontally.
  queueMicrotask(() => {
    if (editorManager.activeFile.peek()?.id === id)
      tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  });
  return tab;
}
