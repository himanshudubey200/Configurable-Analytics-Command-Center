// dragdrop.js - widget palette drag-to-add & canvas card drag-to-reorder
let draggedCardIndex = null;

function setupDragDrop() {
  const palette = document.getElementById("palette");
  palette.innerHTML = "";
  Object.keys(Widgets.TYPES).forEach(type => {
    const item = document.createElement("div");
    item.className = "palette-item";
    item.draggable = true;
    item.textContent = "+ " + Widgets.TYPES[type];
    item.addEventListener("dragstart", e => {
      draggedCardIndex = null;
      e.dataTransfer.setData("text/plain", type);
    });
    item.addEventListener("click", () => addWidget(type));
    palette.appendChild(item);
  });

  canvas.addEventListener("dragover", e => { e.preventDefault(); canvas.classList.add("over"); });
  canvas.addEventListener("dragleave", () => canvas.classList.remove("over"));
  canvas.addEventListener("drop", e => {
    e.preventDefault();
    canvas.classList.remove("over");

    // Reorder existing widget if dragged inside canvas
    const targetBox = e.target.closest(".wbox");
    if (draggedCardIndex !== null) {
      const toIndex = targetBox ? Number(targetBox.dataset.i) : widgets.length - 1;
      if (draggedCardIndex !== toIndex) {
        const [moved] = widgets.splice(draggedCardIndex, 1);
        widgets.splice(toIndex, 0, moved);
        persist();
        render();
      }
      draggedCardIndex = null;
      return;
    }

    // Otherwise add new widget from palette
    const type = e.dataTransfer.getData("text/plain");
    if (Widgets.TYPES[type]) addWidget(type);
  });
}
