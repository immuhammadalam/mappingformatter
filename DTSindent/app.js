(function () {
  "use strict";

  const inputEl = document.getElementById("input");
  const outputEl = document.getElementById("output");
  const btnFormat = document.getElementById("btnFormat");
  const btnCopy = document.getElementById("btnCopy");
  const optSplit = document.getElementById("optSplitIfThen");
  const optSplitOw = document.getElementById("optSplitOtherwise");
  const optBlank = document.getElementById("optPreserveBlank");
  const optUpper = document.getElementById("optUppercaseFunctions");

  function readOptions() {
    return {
      splitIfThen: optSplit.checked,
      splitOtherwise: optSplitOw.checked,
      preserveBlank: optBlank.checked,
      uppercaseFunctions: optUpper.checked,
    };
  }

  function run() {
    const text = inputEl.value;
    const formatted = MappingFormatter.formatMapping(text, readOptions());
    outputEl.textContent = formatted;
  }

  btnFormat.addEventListener("click", run);

  btnCopy.addEventListener("click", async () => {
    if (!outputEl.textContent) run();
    try {
      await navigator.clipboard.writeText(outputEl.textContent || "");
      const prev = btnCopy.textContent;
      btnCopy.textContent = "Copied";
      setTimeout(() => {
        btnCopy.textContent = prev;
      }, 1500);
    } catch {
      btnCopy.textContent = "Copy failed";
      setTimeout(() => {
        btnCopy.textContent = "Copy output";
      }, 2000);
    }
  });

  inputEl.value = `[v1]
// Example: unit descriptor
MAP from DEFAULT-LANGUAGE
IF tradeItemUnitDescriptorCode is ORDERABLE THEN LOOKUP "Units/orderable" from tradeItem to orderableFlag
OTHERWISE NO-MAP`;

  run();
})();
