/* global Office, MappingFormatter */
(function () {
  "use strict";

  Office.onReady(function () {
    var inputEl = document.getElementById("input");
    var outputEl = document.getElementById("output");
    var btnFormat = document.getElementById("btnFormat");
    var btnCopy = document.getElementById("btnCopy");
    var optSplit = document.getElementById("optSplitIfThen");
    var optSplitOw = document.getElementById("optSplitOtherwise");
    var optBlank = document.getElementById("optPreserveBlank");
    var optUpper = document.getElementById("optUppercaseFunctions");

    function readOptions() {
      return {
        splitIfThen: optSplit.checked,
        splitOtherwise: optSplitOw.checked,
        preserveBlank: optBlank.checked,
        uppercaseFunctions: optUpper.checked,
      };
    }

    function run() {
      var text = inputEl.value;
      outputEl.textContent = MappingFormatter.formatMapping(text, readOptions());
    }

    btnFormat.addEventListener("click", run);

    btnCopy.addEventListener("click", function () {
      if (!outputEl.textContent) run();
      var t = outputEl.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(
          function () {
            flashCopied();
          },
          function () {
            copyFallback(t);
            flashCopied();
          }
        );
      } else {
        copyFallback(t);
        flashCopied();
      }
    });

    function flashCopied() {
      var prev = btnCopy.textContent;
      btnCopy.textContent = "Copied";
      setTimeout(function () {
        btnCopy.textContent = prev;
      }, 1500);
    }

    function copyFallback(text) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        document.execCommand("copy");
      } finally {
        document.body.removeChild(ta);
      }
    }

    inputEl.value =
      "[v1]\n// paste mapping from sheet\nMAP from DEFAULT-LANGUAGE\nIF tradeItemUnitDescriptorCode is ORDERABLE THEN LOOKUP \"Units/code\" from a to b\nOTHERWISE NO-MAP";
    run();
  });
})();
